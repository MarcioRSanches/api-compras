// POST /purchases — fluxo principal: 201 com a compra criada (rota protegida por JWT).
//
// Cada compra baixa o estoque (que é finito e só volta ao reiniciar a API), então:
//  - cada iteração compra 1 unidade, seguindo uma agenda montada no setup() a partir do
//    estoque real, para nunca pedir mais do que existe (evita 409);
//  - a pausa entre iterações é maior (3 s) para o total de compras caber no estoque do seed.
// Reinicie a API antes de cada execução deste script para partir do estoque inicial.
import { sleep } from 'k6';
import exec from 'k6/execution';
import { getToken } from './helpers/auth.js';
import { getProductsInStock } from './helpers/products.js';
import { createPurchase, buildPurchaseSchedule } from './helpers/purchases.js';
import { checkResponse } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';

const OPERATION = 'purchases_create';
const THINK_TIME = Number(__ENV.THINK_TIME) || 3;
export const options = buildOptions(OPERATION);

export function setup() {
  const token = getToken();
  const schedule = buildPurchaseSchedule(getProductsInStock(token));
  console.log(`Estoque disponível para o teste: ${schedule.length} unidades`);
  return { token, schedule };
}

export default function ({ token, schedule }) {
  // iterationInTest é único e crescente entre todos os VUs: cada compra usa uma unidade diferente.
  const productId = schedule[exec.scenario.iterationInTest % schedule.length];
  const res = createPurchase(token, [{ productId, quantity: 1 }], OPERATION);
  checkResponse(res, OPERATION, 201, {
    'retorna id da compra': (b) => typeof b.id === 'number',
    'compra contém o item pedido': (b) => b.items.length === 1 && b.items[0].productId === productId,
    'total maior que zero': (b) => b.total > 0,
  });
  sleep(THINK_TIME);
}
