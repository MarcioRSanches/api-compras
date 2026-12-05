// GET /purchases — fluxo principal: 200 com as compras do usuário (rota protegida por JWT).
import { sleep } from 'k6';
import { getToken } from './helpers/auth.js';
import { listPurchases } from './helpers/purchases.js';
import { checkResponse } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';
import { THINK_TIME } from './helpers/config.js';

const OPERATION = 'purchases_list';
export const options = buildOptions(OPERATION);

export function setup() {
  return { token: getToken() };
}

export default function ({ token }) {
  const res = listPurchases(token, OPERATION);
  checkResponse(res, OPERATION, 200, {
    'total confere com data': (b) => Array.isArray(b.data) && b.total === b.data.length,
  });
  sleep(THINK_TIME);
}
