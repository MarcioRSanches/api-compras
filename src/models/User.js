const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('models');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class User {
  constructor({ id, name, email, passwordHash, createdAt = new Date().toISOString() }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt;
  }

  /** Representação segura (sem o hash da senha) para devolver nas respostas. */
  toPublic() {
    return { id: this.id, name: this.name, email: this.email, createdAt: this.createdAt };
  }

  /** Valida e normaliza os dados de cadastro. Lança AppError 400 se inválido. */
  static validateRegistration(data = {}) {
    const details = [];
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    const password = typeof data.password === 'string' ? data.password : '';

    if (name.length < 2 || name.length > 100) {
      details.push({ field: 'name', message: 'Deve ter entre 2 e 100 caracteres' });
    }
    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      details.push({ field: 'email', message: 'E-mail inválido' });
    }
    // bcrypt considera apenas os 72 primeiros bytes da senha.
    if (password.length < 6 || Buffer.byteLength(password) > 72) {
      details.push({ field: 'password', message: 'Deve ter entre 6 e 72 caracteres' });
    }

    if (details.length) {
      log.debug('Validação de cadastro de usuário falhou', { fields: details.map((d) => d.field) });
      throw AppError.validation(details);
    }
    return { name, email, password };
  }

  /** Valida e normaliza as credenciais de login. Lança AppError 400 se inválido. */
  static validateLogin(data = {}) {
    const details = [];
    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    const password = typeof data.password === 'string' ? data.password : '';

    if (!email) details.push({ field: 'email', message: 'Obrigatório' });
    if (!password) details.push({ field: 'password', message: 'Obrigatório' });

    if (details.length) {
      log.debug('Validação de login falhou', { fields: details.map((d) => d.field) });
      throw AppError.validation(details);
    }
    return { email, password };
  }
}

module.exports = User;
