const { db } = require('../database/memory');
const { createLogger } = require('../utils/logger');

const log = createLogger('repositories');

const healthRepository = {
  /** Verifica se o banco em memória está acessível e devolve o tamanho de cada tabela. */
  async ping() {
    const tables = {
      users: db.users.size,
      products: db.products.size,
      purchases: db.purchases.size,
    };
    log.debug('health.ping', tables);
    return tables;
  },
};

module.exports = healthRepository;
