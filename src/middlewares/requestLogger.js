const { createLogger } = require('../utils/logger');

const log = createLogger('middlewares');

/** Log de acesso: uma linha por requisição, com status e duração. */
function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();
  log.debug('Requisição recebida', { method: req.method, url: req.originalUrl, ip: req.ip });

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    // Falhas (4xx/5xx) são `warn` aqui; o errorHandler registra o `error` detalhado dos 5xx.
    const level = res.statusCode >= 400 ? 'warn' : 'info';
    log[level]('Requisição finalizada', {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
      userId: req.user?.id,
    });
  });

  next();
}

module.exports = requestLogger;
