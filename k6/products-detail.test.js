// GET /products/{id} — fluxo principal: 200 com o produto pedido (rota protegida por JWT).
import { sleep } from 'k6';
import { getToken } from './helpers/auth.js';
import { getProductsInStock } from './helpers/products.js';
import { get, checkResponse } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';
import { THINK_TIME } from './helpers/config.js';

const OPERATION = 'products_detail';
export const options = buildOptions(OPERATION);

export function setup() {
  const token = getToken();
  // IDs reais lidos da API, em vez de fixos no script.
  const productIds = getProductsInStock(token).map((p) => p.id);
  return { token, productIds };
}

export default function ({ token, productIds }) {
  const id = productIds[(__VU + __ITER) % productIds.length];
  const res = get(`/products/${id}`, { token, operation: OPERATION });
  checkResponse(res, OPERATION, 200, {
    'retorna o produto pedido': (b) => b.id === id,
    'retorna nome e preço': (b) => typeof b.name === 'string' && typeof b.price === 'number',
  });
  sleep(THINK_TIME);
}
