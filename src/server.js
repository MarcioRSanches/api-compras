const config = require('./config');
const createApp = require('./app');
const seed = require('./database/seed');
const { createLogger, flush } = require('./utils/logger');

const log = createLogger('server');

async function start() {
  if (config.jwt.usingDefaultSecret) {
    log.warn('JWT_SECRET não definido: usando segredo padrão de desenvolvimento');
  }

  if (config.seed) {
    await seed();
  }

  const app = createApp();
  const server = app.listen(config.port, (err) => {
    // No Express 5 o callback também recebe o erro de listen (ex.: porta em uso);
    // nesse caso o handler de 'error' abaixo registra e encerra.
    if (err) return;
    log.info('Servidor iniciado', {
      port: config.port,
      env: config.env,
      api: `http://localhost:${config.port}`,
      swagger: `http://localhost:${config.port}/api-docs`,
      logDir: config.log.dir,
    });
  });

  server.on('error', (err) => {
    log.error('Falha ao iniciar o servidor', { err });
    flush().finally(() => process.exit(1));
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    log.info('Sinal recebido, encerrando servidor', { signal });
    server.close(() => flush().finally(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('uncaughtException', (err) => {
  log.error('uncaughtException', { err });
  flush().finally(() => process.exit(1));
});
process.on('unhandledRejection', (reason) => {
  log.error('unhandledRejection', { err: reason instanceof Error ? reason : new Error(String(reason)) });
});

start().catch((err) => {
  log.error('Falha na inicialização', { err });
  flush().finally(() => process.exit(1));
});
