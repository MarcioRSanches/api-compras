const { db, nextId } = require('../database/memory');
const Product = require('../models/Product');
const { createLogger } = require('../utils/logger');

const log = createLogger('repositories');

const productRepository = {
  async create({ name, description, price, stock }) {
    const product = new Product({ id: nextId('products'), name, description, price, stock });
    db.products.set(product.id, product);
    log.info('products.create', { productId: product.id, name: product.name });
    return product;
  },

  async findAll({ search } = {}) {
    let products = [...db.products.values()];
    if (search) {
      const term = search.toLowerCase();
      products = products.filter(
        (p) => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term),
      );
    }
    log.debug('products.findAll', { search: search || null, count: products.length });
    return products;
  },

  async findById(id) {
    const product = db.products.get(id) || null;
    log.debug('products.findById', { id, found: Boolean(product) });
    return product;
  },

  /** Baixa o estoque. Lança erro se o estoque ficaria negativo (proteção de integridade). */
  async decreaseStock(id, quantity) {
    const product = db.products.get(id);
    if (!product) throw new Error(`Produto ${id} inexistente ao baixar estoque`);
    if (product.stock < quantity) {
      throw new Error(`Estoque negativo evitado para o produto ${id}`);
    }
    const before = product.stock;
    product.stock -= quantity;
    log.info('products.decreaseStock', { productId: id, quantity, stockBefore: before, stockAfter: product.stock });
    return product;
  },
};

module.exports = productRepository;
