const { request } = require('../helpers/http');
const { login } = require('../helpers/auth');
const { expectConformToSchema } = require('../helpers/schema');
const env = require('../helpers/env');
const data = require('./data/login.json');

describe('Autenticação', () => {
  describe('POST /auth/login', () => {
    it('200 - credenciais válidas respeitam o schema LoginResponse', async () => {
      const res = await login(env.user.email, env.user.password);
      expectConformToSchema(res, 'POST', '/auth/login', 200);
    });

    it('400 - corpo sem password respeita o schema Error', async () => {
      const res = await request({ method: 'POST', path: '/auth/login', body: { email: env.user.email } });
      expectConformToSchema(res, 'POST', '/auth/login', 400);
    });

    it('401 - senha incorreta respeita o schema Error', async () => {
      const res = await login(env.user.email, data.wrongPassword);
      expectConformToSchema(res, 'POST', '/auth/login', 401);
    });
  });
});
