const { request } = require('../helpers/http');
const { getToken } = require('../helpers/auth');
const { expectConformToSchema } = require('../helpers/schema');

describe('Produtos', () => {
  describe('GET /products', () => {
    it('200 - lista de produtos respeita o schema', async () => {
      const res = await request({ path: '/products', token: await getToken() });
      expectConformToSchema(res, 'GET', '/products', 200);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request({ path: '/products' });
      expectConformToSchema(res, 'GET', '/products', 401);
    });
  });
});
