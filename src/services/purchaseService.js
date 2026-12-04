const Purchase = require('../models/Purchase');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('services');

// Valores monetários são somados em centavos para evitar erros de ponto flutuante.
const toCents = (value) => Math.round(value * 100);
const fromCents = (cents) => cents / 100;

const purchaseService = {
  /**
   * Realiza uma compra: valida os itens, confere produtos e estoque,
   * baixa o estoque e registra a compra. Tudo ou nada — se qualquer item
   * for inválido, nenhum estoque é alterado.
   */
  async create(userId, data) {
    const requested = Purchase.validateItems(data);
    log.info('purchases.create iniciado', { userId, items: requested });

    // 1) Resolve os produtos e reúne todos os problemas antes de alterar qualquer coisa.
    const lines = [];
    const missing = [];
    const insufficient = [];

    for (const { productId, quantity } of requested) {
      const product = await productRepository.findById(productId);
      if (!product) {
        missing.push({ field: 'productId', productId, message: 'Produto não encontrado' });
      } else if (!product.hasStock(quantity)) {
        insufficient.push({
          field: 'quantity',
          productId,
          requested: quantity,
          available: product.stock,
          message: `Estoque insuficiente para "${product.name}"`,
        });
      } else {
        lines.push({ product, quantity });
      }
    }

    if (missing.length) {
      log.warn('purchases.create rejeitado: produto(s) inexistente(s)', { userId, missing });
      throw new AppError('Um ou mais produtos não existem', 404, 'PRODUCT_NOT_FOUND', missing);
    }
    if (insufficient.length) {
      log.warn('purchases.create rejeitado: estoque insuficiente', { userId, insufficient });
      throw AppError.conflict('Estoque insuficiente para um ou mais produtos', 'INSUFFICIENT_STOCK', insufficient);
    }

    // 2) Monta os itens com o preço vigente no momento da compra (snapshot).
    const items = lines.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity,
      subtotal: fromCents(toCents(product.price) * quantity),
    }));
    const total = fromCents(items.reduce((sum, item) => sum + toCents(item.subtotal), 0));

    // 3) Baixa o estoque e grava a compra.
    for (const { product, quantity } of lines) {
      await productRepository.decreaseStock(product.id, quantity);
    }
    const purchase = await purchaseRepository.create({ userId, items, total, status: 'COMPLETED' });

    log.info('purchases.create concluído', { userId, purchaseId: purchase.id, total });
    return purchase.toPublic();
  },

  async listByUser(userId) {
    const purchases = await purchaseRepository.findByUserId(userId);
    log.info('purchases.listByUser', { userId, count: purchases.length });
    return purchases.map((p) => p.toPublic());
  },

  async getByIdForUser(userId, purchaseId) {
    const purchase = await purchaseRepository.findById(purchaseId);
    // Compra de outro usuário responde 404 para não revelar que ela existe.
    if (!purchase || purchase.userId !== userId) {
      log.warn('purchases.getByIdForUser: não encontrada ou de outro usuário', {
        userId,
        purchaseId,
        exists: Boolean(purchase),
      });
      throw AppError.notFound('Compra não encontrada', 'PURCHASE_NOT_FOUND');
    }
    return purchase.toPublic();
  },
};

module.exports = purchaseService;
