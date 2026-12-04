const { request } = require('../helpers/http');
const { getToken } = require('../helpers/auth');
const { expectConformToSchema } = require('../helpers/schema');
const { detail } = require('./data/purchases.json');

describe('Compras', () => {
  describe('GET /purchases/{id}', () => {
    const route = '/purchases/{id}';

    it('200 - compra do próprio usuário respeita o schema Purchase', async () => {
      const res = await request({ path: `/purchases/${detail.ownPurchaseId}`, token: await getToken() });
      expectConformToSchema(res, 'GET', route, 200);
    });

    it('400 - id inválido respeita o schema Error', async () => {
      const res = await request({ path: `/purchases/${detail.invalidId}`, token: await getToken() });
      expectConformToSchema(res, 'GET', route, 400);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request({ path: `/purchases/${detail.ownPurchaseId}` });
      expectConformToSchema(res, 'GET', route, 401);
    });

    it('404 - compra de outro usuário respeita o schema Error', async () => {
      const res = await request({ path: `/purchases/${detail.otherUserPurchaseId}`, token: await getToken() });
      expectConformToSchema(res, 'GET', route, 404);
    });
  });
});
