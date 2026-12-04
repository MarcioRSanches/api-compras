// Validação de JSON Schema: lê o schema de cada resposta direto do Swagger e valida o corpo recebido.
const fs = require('fs');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { expect } = require('chai');
const { swaggerPath } = require('./env');

const swagger = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));

const ajv = new Ajv({ strict: false, allErrors: true });
addFormats(ajv);
ajv.addFormat('double', true);
ajv.addFormat('password', true);

function resolveRef(ref) {
  return ref.replace(/^#\//, '').split('/').reduce((obj, key) => obj[key], swagger);
}

function deref(node) {
  if (Array.isArray(node)) return node.map(deref);
  if (node && typeof node === 'object') {
    if (node.$ref) return deref(resolveRef(node.$ref));
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, deref(v)]));
  }
  return node;
}

const cache = new Map();

/** Schema (com $ref resolvidos) da resposta `status` da operação `method route` do Swagger. */
function getResponseSchema(method, route, status) {
  const operation = swagger.paths[route] && swagger.paths[route][method.toLowerCase()];
  if (!operation) throw new Error(`Operação ${method} ${route} não existe no Swagger`);
  const response = operation.responses[String(status)];
  if (!response) throw new Error(`Status ${status} não documentado em ${method} ${route}`);
  return deref(response).content['application/json'].schema;
}

function getValidator(method, route, status) {
  const key = `${method} ${route} ${status}`;
  if (!cache.has(key)) cache.set(key, ajv.compile(getResponseSchema(method, route, status)));
  return cache.get(key);
}

/**
 * Asserções Chai de conformidade: status esperado, corpo JSON e JSON Schema do Swagger.
 * @param {object} res  resposta devolvida por request()
 * @param {string} method verbo da operação (ex.: 'GET')
 * @param {string} route  caminho como no Swagger (ex.: '/products/{id}')
 * @param {number} status status code documentado que se espera receber
 */
function expectConformToSchema(res, method, route, status) {
  expect(res.status, `status code de ${method} ${route}`).to.equal(status);
  expect(res.contentType, 'Content-Type').to.match(/application\/json/i);
  expect(res.parseError, 'o corpo deve ser um JSON válido').to.equal(null);
  expect(res.body, 'o corpo da resposta não pode ser vazio').to.not.equal(undefined);

  const validate = getValidator(method, route, status);
  const valid = validate(res.body);
  const detalhes = valid
    ? ''
    : validate.errors.map((e) => `${e.instancePath || '(raiz)'} ${e.message}`).join('; ');
  expect(valid, `corpo fora do JSON Schema do Swagger: ${detalhes}\nCorpo: ${JSON.stringify(res.body)}`).to.equal(true);
}

module.exports = { expectConformToSchema, getResponseSchema };
