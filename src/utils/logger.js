const fs = require('node:fs');
const path = require('node:path');
const { AsyncLocalStorage } = require('node:async_hooks');
const config = require('../config');

/**
 * Logger por camada.
 *
 * - Cada camada (server, controllers, middlewares, services, models, repositories)
 *   grava em seu próprio arquivo: logs/<camada>.log (uma linha JSON por evento).
 * - Eventos `error` de qualquer camada também vão para logs/errors.log.
 * - O requestId da requisição em andamento é anexado automaticamente
 *   (via AsyncLocalStorage), permitindo seguir uma requisição entre as camadas.
 * - Campos sensíveis (senha, token, etc.) são mascarados.
 */

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const SENSITIVE_KEYS = new Set(['password', 'passwordhash', 'token', 'authorization', 'secret']);

const requestContext = new AsyncLocalStorage();
const streams = new Map();

fs.mkdirSync(config.log.dir, { recursive: true });

function getStream(name) {
  let stream = streams.get(name);
  if (!stream) {
    stream = fs.createWriteStream(path.join(config.log.dir, `${name}.log`), { flags: 'a' });
    // Falha ao gravar log nunca deve derrubar a aplicação.
    stream.on('error', (err) => console.error(`[logger] falha ao gravar ${name}.log:`, err.message));
    streams.set(name, stream);
  }
  return stream;
}

function serializeError(err) {
  return {
    name: err.name,
    message: err.message,
    code: err.code,
    statusCode: err.statusCode,
    stack: err.stack,
  };
}

function sanitize(value, depth = 0) {
  if (value instanceof Error) return serializeError(value);
  if (value === null || typeof value !== 'object') return value;
  if (depth >= 5) return '[profundidade máxima]';
  if (Array.isArray(value)) return value.map((item) => sanitize(item, depth + 1));

  const result = {};
  for (const [key, val] of Object.entries(value)) {
    result[key] = SENSITIVE_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : sanitize(val, depth + 1);
  }
  return result;
}

function createLogger(layer) {
  function write(level, message, meta) {
    const toFile = LEVELS[level] <= LEVELS[config.log.fileLevel];
    const toConsole = LEVELS[level] <= LEVELS[config.log.consoleLevel];
    if (!toFile && !toConsole) return;

    const requestId = requestContext.getStore()?.requestId;
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      layer,
      ...(requestId && { requestId }),
      message,
      ...(meta && { meta: sanitize(meta) }),
    };

    if (toFile) {
      const line = `${JSON.stringify(entry)}\n`;
      getStream(layer).write(line);
      if (level === 'error') getStream('errors').write(line);
    }

    if (toConsole) {
      const rid = requestId ? ` (${requestId.slice(0, 8)})` : '';
      const extra = entry.meta ? ` ${JSON.stringify(entry.meta)}` : '';
      const out = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
      out(`${entry.timestamp} ${level.toUpperCase().padEnd(5)} [${layer}]${rid} ${message}${extra}`);
    }
  }

  return {
    error: (message, meta) => write('error', message, meta),
    warn: (message, meta) => write('warn', message, meta),
    info: (message, meta) => write('info', message, meta),
    debug: (message, meta) => write('debug', message, meta),
  };
}

/** Executa `fn` com o contexto (ex.: requestId) disponível para todos os logs gerados nela. */
function runWithContext(context, fn) {
  return requestContext.run(context, fn);
}

/** Aguarda os streams esvaziarem (usado no encerramento da aplicação). */
function flush() {
  return Promise.all(
    [...streams.values()].map((s) => new Promise((resolve) => s.end(resolve))),
  );
}

module.exports = { createLogger, runWithContext, flush };
