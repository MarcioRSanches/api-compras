// GET /health — fluxo principal: 200 com status "ok".
import { sleep } from 'k6';
import { get, checkResponse } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';
import { THINK_TIME } from './helpers/config.js';

const OPERATION = 'health';
export const options = buildOptions(OPERATION);

export default function () {
  const res = get('/health', { operation: OPERATION });
  checkResponse(res, OPERATION, 200, {
    'status é ok': (b) => b.status === 'ok',
  });
  sleep(THINK_TIME);
}
