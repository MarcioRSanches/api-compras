// GET /products — fluxo principal: 200 com a lista de produtos (rota protegida por JWT).
import { sleep } from 'k6';
import { getToken } from './helpers/auth.js';
import { listProducts } from './helpers/products.js';
import { checkResponse } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';
import { THINK_TIME } from './helpers/config.js';

const OPERATION = 'products_list';
export const options = buildOptions(OPERATION);

export function setup() {
  return { token: getToken() };
}

export default function ({ token }) {
  const res = listProducts(token, OPERATION);
  checkResponse(res, OPERATION, 200, {
    'total confere com data': (b) => Array.isArray(b.data) && b.total === b.data.length,
    'lista não vazia': (b) => b.data.length > 0,
  });
  sleep(THINK_TIME);
}
