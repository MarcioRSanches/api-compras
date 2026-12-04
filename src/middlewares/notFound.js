const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('middlewares');

function notFound(req, res, next) {
  log.warn('Rota não encontrada', { method: req.method, url: req.originalUrl });
  next(AppError.notFound(`Rota ${req.method} ${req.originalUrl} não encontrada`, 'ROUTE_NOT_FOUND'));
}

module.exports = notFound;
