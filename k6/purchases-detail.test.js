// GET /purchases/{id} — fluxo principal: 200 com a compra do usuário (rota protegida por JWT).
import { sleep } from 'k6';
import { getToken } from './helpers/auth.js';
import { listPurchases } from './helpers/purchases.js';
import { get, checkResponse } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';
import { THINK_TIME } from './helpers/config.js';

const OPERATION = 'purchases_detail';
export const options = buildOptions(OPERATION);

export function setup() {
  const token = getToken();
  // Usa as compras que já pertencem ao usuário (compra de outro usuário retorna 404).
  const purchaseIds = listPurchases(token).json('data').map((p) => p.id);
  if (purchaseIds.length === 0) throw new Error('O usuário não possui compras para consultar');
  return { token, purchaseIds };
}

export default function ({ token, purchaseIds }) {
  const id = purchaseIds[(__VU + __ITER) % purchaseIds.length];
  const res = get(`/purchases/${id}`, { token, operation: OPERATION });
  checkResponse(res, OPERATION, 200, {
    'retorna a compra pedida': (b) => b.id === id,
    'retorna itens e total': (b) => Array.isArray(b.items) && typeof b.total === 'number',
  });
  sleep(THINK_TIME);
}
