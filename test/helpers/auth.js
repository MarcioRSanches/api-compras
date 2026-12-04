// Funções reutilizáveis de autenticação.
const { expect } = require('chai');
const { request } = require('./http');
const env = require('./env');

let cachedToken;

/** Faz POST /auth/login e devolve a resposta completa. */
function login(email, password) {
  return request({ method: 'POST', path: '/auth/login', body: { email, password } });
}

/** Devolve o token do usuário definido no .env (faz o login uma única vez por execução). */
async function getToken() {
  if (!cachedToken) {
    const res = await login(env.user.email, env.user.password);
    expect(res.status, 'login de preparação deve retornar 200').to.equal(200);
    expect(res.body, 'login de preparação deve devolver um token').to.have.property('token').that.is.a('string');
    cachedToken = res.body.token;
  }
  return cachedToken;
}

/** E-mail único para cadastros, evitando colisão entre execuções (o banco é em memória). */
function uniqueEmail(prefix, domain) {
  return `${prefix}.${Date.now()}${Math.floor(Math.random() * 1000)}@${domain}`;
}

module.exports = { login, getToken, uniqueEmail };
