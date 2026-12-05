// POST /auth/register — fluxo principal: 201 com o usuário cadastrado.
import { sleep } from 'k6';
import { post, checkResponse } from './helpers/http.js';
import { uniqueEmail } from './helpers/auth.js';
import { buildOptions } from './helpers/options.js';
import { THINK_TIME, USER } from './helpers/config.js';

const OPERATION = 'auth_register';
export const options = buildOptions(OPERATION);

export default function () {
  const email = uniqueEmail('carla');
  const res = post(
    '/auth/register',
    { name: 'Carla Performance', email, password: USER.password },
    { operation: OPERATION },
  );
  checkResponse(res, OPERATION, 201, {
    'retorna id': (b) => typeof b.id === 'number',
    'retorna o e-mail cadastrado': (b) => b.email === email,
    'não expõe a senha': (b) => b.password === undefined,
  });
  sleep(THINK_TIME);
}
