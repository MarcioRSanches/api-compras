const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('models');

const MAX_ITEMS = 50;
const MAX_QUANTITY = 1000;

class Purchase {
  /**
   * @param {object} data
   * @param {Array<{productId:number,name:string,unitPrice:number,quantity:number,subtotal:number}>} data.items
   */
  constructor({ id, userId, items, total, status = 'COMPLETED', createdAt = new Date().toISOString() }) {
    this.id = id;
    this.userId = userId;
    this.items = items;
    this.total = total;
    this.status = status;
    this.createdAt = createdAt;
  }

  toPublic() {
    return {
      id: this.id,
      userId: this.userId,
      items: this.items,
      total: this.total,
      status: this.status,
      createdAt: this.createdAt,
    };
  }

  /**
   * Valida a lista de itens enviada e agrupa produtos repetidos somando as quantidades.
   * Retorna [{ productId, quantity }]. Lança AppError 400 se inválida.
   */
  static validateItems(data = {}) {
    const items = data.items;
    if (!Array.isArray(items) || items.length === 0) {
      log.debug('Validação de compra falhou: lista de itens ausente ou vazia');
      throw AppError.validation([{ field: 'items', message: 'Informe ao menos um item' }]);
    }
    if (items.length > MAX_ITEMS) {
      throw AppError.validation([{ field: 'items', message: `No máximo ${MAX_ITEMS} itens por compra` }]);
    }

    const details = [];
    const merged = new Map();

    items.forEach((item, index) => {
      const productId = item?.productId;
      const quantity = item?.quantity;

      if (!Number.isInteger(productId) || productId <= 0) {
        details.push({ field: `items[${index}].productId`, message: 'Deve ser um inteiro positivo' });
      }
      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_QUANTITY) {
        details.push({
          field: `items[${index}].quantity`,
          message: `Deve ser um inteiro entre 1 e ${MAX_QUANTITY}`,
        });
      }
      if (Number.isInteger(productId) && Number.isInteger(quantity) && productId > 0 && quantity > 0) {
        merged.set(productId, (merged.get(productId) || 0) + quantity);
      }
    });

    if (details.length) {
      log.debug('Validação de itens da compra falhou', { details });
      throw AppError.validation(details);
    }

    return [...merged].map(([productId, quantity]) => ({ productId, quantity }));
  }
}

module.exports = Purchase;
