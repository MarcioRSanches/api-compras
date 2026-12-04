const { request } = require('../helpers/http');
const { getToken } = require('../helpers/auth');
const { expectConformToSchema } = require('../helpers/schema');
const data = require('./data/products.json');

describe('Produtos', () => {
  describe('GET /products/{id}', () => {
    const route = '/products/{id}';

    it('200 - produto existente respeita o schema Product', async () => {
      const res = await request({ path: `/products/${data.existingId}`, token: await getToken() });
      expectConformToSchema(res, 'GET', route, 200);
    });

    it('400 - id inválido respeita o schema Error', async () => {
      const res = await request({ path: `/products/${data.invalidId}`, token: await getToken() });
      expectConformToSchema(res, 'GET', route, 400);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request({ path: `/products/${data.existingId}` });
      expectConformToSchema(res, 'GET', route, 401);
    });

    it('404 - produto inexistente respeita o schema Error', async () => {
      const res = await request({ path: `/products/${data.nonexistentId}`, token: await getToken() });
      expectConformToSchema(res, 'GET', route, 404);
    });
  });
});
