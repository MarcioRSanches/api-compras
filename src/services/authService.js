const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('services');

// Hash fictício usado para manter o tempo de resposta do login parecido
// quando o e-mail não existe (evita descobrir e-mails cadastrados por tempo).
const DUMMY_HASH = bcrypt.hashSync('senha-ficticia', config.bcryptRounds);

const authService = {
  async register(data) {
    const { name, email, password } = User.validateRegistration(data);

    if (await userRepository.findByEmail(email)) {
      log.warn('auth.register rejeitado: e-mail já cadastrado', { email });
      throw AppError.conflict('E-mail já cadastrado', 'EMAIL_ALREADY_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    const user = await userRepository.create({ name, email, passwordHash });

    log.info('auth.register concluído', { userId: user.id, email });
    return user.toPublic();
  },

  async login(data) {
    const { email, password } = User.validateLogin(data);

    const user = await userRepository.findByEmail(email);
    const passwordOk = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

    if (!user || !passwordOk) {
      // O motivo real fica só no log; o cliente recebe sempre a mesma mensagem.
      log.warn('auth.login falhou', { email, reason: user ? 'senha incorreta' : 'e-mail não cadastrado' });
      throw AppError.unauthorized('E-mail ou senha inválidos', 'INVALID_CREDENTIALS');
    }

    const token = jwt.sign({ email: user.email }, config.jwt.secret, {
      algorithm: 'HS256',
      subject: String(user.id),
      expiresIn: config.jwt.expiresIn,
    });

    log.info('auth.login concluído', { userId: user.id });
    return {
      token,
      tokenType: 'Bearer',
      expiresIn: config.jwt.expiresIn,
      user: user.toPublic(),
    };
  },

  /** Valida o token JWT e devolve o usuário dono dele. */
  async authenticate(token) {
    let payload;
    try {
      payload = jwt.verify(token, config.jwt.secret, { algorithms: ['HS256'] });
    } catch (err) {
      const expired = err.name === 'TokenExpiredError';
      log.warn('auth.authenticate: token rejeitado', { reason: err.message });
      throw AppError.unauthorized(
        expired ? 'Token expirado' : 'Token inválido',
        expired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
      );
    }

    const user = await userRepository.findById(Number(payload.sub));
    if (!user) {
      log.warn('auth.authenticate: token válido de usuário inexistente', { sub: payload.sub });
      throw AppError.unauthorized('Token inválido', 'INVALID_TOKEN');
    }
    return user.toPublic();
  },
};

module.exports = authService;
