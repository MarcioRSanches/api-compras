const { db, nextId } = require('../database/memory');
const User = require('../models/User');
const { createLogger } = require('../utils/logger');

const log = createLogger('repositories');

// Métodos assíncronos para que a troca por um banco real não altere as camadas superiores.
const userRepository = {
  async create({ name, email, passwordHash }) {
    const user = new User({ id: nextId('users'), name, email, passwordHash });
    db.users.set(user.id, user);
    log.info('users.create', { userId: user.id, email: user.email });
    return user;
  },

  async findById(id) {
    const user = db.users.get(id) || null;
    log.debug('users.findById', { id, found: Boolean(user) });
    return user;
  },

  async findByEmail(email) {
    const user = [...db.users.values()].find((u) => u.email === email) || null;
    log.debug('users.findByEmail', { email, found: Boolean(user) });
    return user;
  },
};

module.exports = userRepository;
