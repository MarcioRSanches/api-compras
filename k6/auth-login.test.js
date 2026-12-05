// POST /auth/login — fluxo principal: 200 com token JWT e dados do usuário.
import { sleep } from 'k6';
import { login } from './helpers/auth.js';
import { checkResponse } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';
import { THINK_TIME, USER } from './helpers/config.js';

const OPERATION = 'auth_login';
export const options = buildOptions(OPERATION);

export default function () {
  const res = login(USER.email, USER.password, OPERATION);
  checkResponse(res, OPERATION, 200, {
    'retorna token': (b) => typeof b.token === 'string' && b.token.length > 0,
    'retorna o usuário logado': (b) => b.user && b.user.email === USER.email,
  });
  sleep(THINK_TIME);
}
