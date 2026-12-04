const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('middlewares');

/** Converte qualquer erro em uma resposta JSON padronizada e registra o evento. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  // Erros do body-parser (JSON malformado, payload grande demais...).
  if (!(err instanceof AppError) && err.type === 'entity.parse.failed') {
    error = new AppError('JSON inválido no corpo da requisição', 400, 'INVALID_JSON');
  } else if (!(err instanceof AppError) && err.type === 'entity.too.large') {
    error = new AppError('Corpo da requisição grande demais', 413, 'PAYLOAD_TOO_LARGE');
  }

  const isExpected = error instanceof AppError;
  const statusCode = isExpected ? error.statusCode : 500;

  if (isExpected && statusCode < 500) {
    // Erros do cliente (4xx): sem stack, apenas o contexto.
    log.warn('Erro tratado', {
      code: error.code,
      statusCode,
      message: error.message,
      details: error.details,
      method: req.method,
      url: req.originalUrl,
    });
  } else {
    // Erros inesperados (5xx): stack completa para investigação.
    log.error('Erro inesperado', { err, method: req.method, url: req.originalUrl });
  }

  if (res.headersSent) return;

  res.status(statusCode).json({
    error: {
      code: isExpected ? error.code : 'INTERNAL_ERROR',
      message: isExpected ? error.message : 'Erro interno do servidor',
      ...(isExpected && error.details && { details: error.details }),
      requestId: req.id,
    },
  });
}

module.exports = errorHandler;
