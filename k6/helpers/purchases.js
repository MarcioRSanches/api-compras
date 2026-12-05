import { get, post } from './http.js';

/** Lista as compras do usuário (GET /purchases). Sem `operation`, é preparação. */
export function listPurchases(token, operation) {
  return get('/purchases', { token, operation });
}

/** Cria uma compra (POST /purchases) com uma lista de { productId, quantity }. */
export function createPurchase(token, items, operation) {
  return post('/purchases', { items }, { token, operation });
}

/**
 * Cria a "agenda" de produtos para o teste de POST /purchases.
 * Cada posição é um productId e representa 1 unidade de estoque; os produtos
 * são intercalados para o estoque acabar junto. Assim, enquanto o teste não
 * passar do total de unidades, nenhuma compra falha por estoque (409).
 */
export function buildPurchaseSchedule(products) {
  const remaining = products.map((p) => ({ id: p.id, left: p.stock }));
  const schedule = [];
  let added = true;
  while (added) {
    added = false;
    for (const p of remaining) {
      if (p.left > 0) {
        schedule.push(p.id);
        p.left -= 1;
        added = true;
      }
    }
  }
  return schedule;
}
