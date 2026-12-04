const { request } = require('../helpers/http');
const { getToken } = require('../helpers/auth');
const { expectConformToSchema } = require('../helpers/schema');
const { create } = require('./data/purchases.json');

describe('Compras', () => {
  describe('POST /purchases', () => {
    const post = async (body, withToken = true) =>
      request({ method: 'POST', path: '/purchases', token: withToken ? await getToken() : undefined, body });

    it('201 - compra válida respeita o schema Purchase', async () => {
      expectConformToSchema(await post(create.valid), 'POST', '/purchases', 201);
    });

    it('400 - lista de itens vazia respeita o schema Error', async () => {
      expectConformToSchema(await post(create.emptyItems), 'POST', '/purchases', 400);
    });

    it('401 - sem token respeita o schema Error', async () => {
      expectConformToSchema(await post(create.noToken, false), 'POST', '/purchases', 401);
    });

    it('404 - produto inexistente respeita o schema Error', async () => {
      expectConformToSchema(await post(create.nonexistentProduct), 'POST', '/purchases', 404);
    });

    it('409 - estoque insuficiente respeita o schema Error', async () => {
      expectConformToSchema(await post(create.outOfStock), 'POST', '/purchases', 409);
    });
  });
});
