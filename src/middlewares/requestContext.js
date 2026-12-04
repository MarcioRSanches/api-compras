const { randomUUID } = require('node:crypto');
const { runWithContext } = require('../utils/logger');

/**
 * Gera um requestId para cada requisição (ou reaproveita o X-Request-Id recebido),
 * devolve no header da resposta e o disponibiliza a todos os logs gerados durante
 * o processamento — em qualquer camada.
 */
function requestContext(req, res, next) {
  const incoming = req.get('x-request-id');
  const requestId = incoming && /^[\w-]{1,64}$/.test(incoming) ? incoming : randomUUID();

  req.id = requestId;
  res.setHeader('X-Request-Id', requestId);
  runWithContext({ requestId }, next);
}

module.exports = requestContext;
