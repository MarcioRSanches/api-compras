const { request } = require('../helpers/http');
const { getToken } = require('../helpers/auth');
const { expectConformToSchema } = require('../helpers/schema');

describe('Compras', () => {
  describe('GET /purchases', () => {
    it('200 - lista de compras respeita o schema', async () => {
      const res = await request({ path: '/purchases', token: await getToken() });
      expectConformToSchema(res, 'GET', '/purchases', 200);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request({ path: '/purchases' });
      expectConformToSchema(res, 'GET', '/purchases', 401);
    });
  });
});
