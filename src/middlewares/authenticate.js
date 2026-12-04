const authService = require('../services/authService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('middlewares');

/**
 * Exige o header `Authorization: Bearer <token>` com um JWT válido.
 * Em caso de sucesso, disponibiliza o usuário em `req.user`.
 */
async function authenticate(req, res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (!header || scheme?.toLowerCase() !== 'bearer' || !token) {
    log.warn('Acesso negado: header Authorization ausente ou malformado', {
      method: req.method,
      url: req.originalUrl,
      hasHeader: Boolean(header),
    });
    throw AppError.unauthorized('Token não informado', 'TOKEN_MISSING');
  }

  req.user = await authService.authenticate(token);
  log.debug('Usuário autenticado', { userId: req.user.id });
  next();
}

module.exports = authenticate;
