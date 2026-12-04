// Root hook do Mocha: falha rápido e com mensagem clara se a API não estiver no ar.
const { baseUrl } = require('./env');

exports.mochaHooks = {
  async beforeAll() {
    try {
      await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(5000) });
    } catch (e) {
      throw new Error(`A API não respondeu em ${baseUrl}. Inicie-a com "npm start" antes de rodar os testes. (${e.message})`);
    }
  },
};
