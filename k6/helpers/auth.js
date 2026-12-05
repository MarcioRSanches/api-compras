import { post } from './http.js';
import { USER } from './config.js';

/** POST /auth/login. Sem `operation`, conta como preparação (setup). */
export function login(email, password, operation) {
  return post('/auth/login', { email, password }, { operation });
}

/** Faz login com o usuário do seed e devolve o token JWT (usar no setup()). */
export function getToken() {
  const res = login(USER.email, USER.password);
  if (res.status !== 200) {
    throw new Error(`Login de preparação falhou: status ${res.status} - ${res.body}`);
  }
  return res.json('token');
}

/** E-mail único por VU/iteração, evitando colisão no cadastro (banco em memória). */
export function uniqueEmail(prefix = 'k6') {
  return `${prefix}.${__VU}.${__ITER}.${Date.now()}@perf.teste.com`;
}
