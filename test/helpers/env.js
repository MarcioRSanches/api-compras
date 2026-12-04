// Carrega o .env da raiz do projeto e expõe a configuração dos testes.
const path = require('path');
const dotenv = require('dotenv');

const root = path.resolve(__dirname, '..', '..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente ${name} não definida. Configure o arquivo .env (veja .env.example).`);
  }
  return value;
}

module.exports = {
  root,
  baseUrl: required('BASE_URL').replace(/\/+$/, ''),
  swaggerPath: path.resolve(root, required('SWAGGER_PATH')),
  timeoutMs: Number(process.env.REQUEST_TIMEOUT_MS || 10000),
  user: {
    email: required('USER_EMAIL'),
    password: required('USER_PASSWORD'),
  },
};
