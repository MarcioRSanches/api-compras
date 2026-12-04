const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('services');

const productService = {
  async list({ search } = {}) {
    const term = typeof search === 'string' ? search.trim() : '';
    const products = await productRepository.findAll({ search: term || undefined });
    log.info('products.list', { search: term || null, count: products.length });
    return products.map((p) => p.toPublic());
  },

  async getById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      log.warn('products.getById: produto não encontrado', { productId: id });
      throw AppError.notFound('Produto não encontrado', 'PRODUCT_NOT_FOUND');
    }
    return product.toPublic();
  },
};

module.exports = productService;
