const { request } = require('../helpers/http');
const { uniqueEmail } = require('../helpers/auth');
const { expectConformToSchema } = require('../helpers/schema');
const env = require('../helpers/env');
const data = require('./data/register.json');

describe('Autenticação', () => {
  describe('POST /auth/register', () => {
    const post = (body) => request({ method: 'POST', path: '/auth/register', body });

    it('201 - cadastro válido respeita o schema User', async () => {
      const res = await post({
        name: data.valid.name,
        email: uniqueEmail(data.valid.emailPrefix, data.valid.emailDomain),
        password: env.user.password,
      });
      expectConformToSchema(res, 'POST', '/auth/register', 201);
    });

    it('400 - e-mail inválido respeita o schema Error', async () => {
      const res = await post({ name: data.invalidEmail.name, email: data.invalidEmail.email, password: env.user.password });
      expectConformToSchema(res, 'POST', '/auth/register', 400);
    });

    it('409 - e-mail já cadastrado respeita o schema Error', async () => {
      const res = await post({ name: 'Usuário Existente', email: env.user.email, password: env.user.password });
      expectConformToSchema(res, 'POST', '/auth/register', 409);
    });
  });
});
