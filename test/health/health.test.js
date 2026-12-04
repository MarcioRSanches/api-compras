const { request } = require('../helpers/http');
const { expectConformToSchema } = require('../helpers/schema');
const data = require('./data/health.json');

describe('Health', () => {
  describe('GET /health', () => {
    it('200 - API saudável respeita o schema Health', async () => {
      const res = await request({ path: data.path });
      expectConformToSchema(res, 'GET', '/health', 200);
    });
    // 503 documentado: não automatizado (exigiria derrubar o banco da API).
  });
});
