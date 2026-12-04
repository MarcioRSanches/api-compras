const { db, nextId } = require('../database/memory');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const log = createLogger('repositories');

const purchaseRepository = {
  async create({ userId, items, total, status }) {
    const purchase = new Purchase({ id: nextId('purchases'), userId, items, total, status });
    db.purchases.set(purchase.id, purchase);
    log.info('purchases.create', {
      purchaseId: purchase.id,
      userId,
      itemCount: items.length,
      total,
    });
    return purchase;
  },

  async findById(id) {
    const purchase = db.purchases.get(id) || null;
    log.debug('purchases.findById', { id, found: Boolean(purchase) });
    return purchase;
  },

  async findByUserId(userId) {
    const purchases = [...db.purchases.values()]
      .filter((p) => p.userId === userId)
      .sort((a, b) => b.id - a.id);
    log.debug('purchases.findByUserId', { userId, count: purchases.length });
    return purchases;
  },
};

module.exports = purchaseRepository;
