import { get } from './http.js';

/** Lista os produtos (GET /products). Sem `operation`, conta como preparação. */
export function listProducts(token, operation) {
  return get('/products', { token, operation });
}

/** Devolve os produtos com estoque > 0 (usar no setup()). */
export function getProductsInStock(token) {
  const res = listProducts(token);
  if (res.status !== 200) throw new Error(`Listagem de produtos falhou: status ${res.status}`);
  return res.json('data').filter((p) => p.stock > 0);
}
