import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from './config.js';

function headers(token) {
  const h = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

/**
 * GET. `operation` é a tag usada pelos thresholds (ex.: "products_list");
 * sem ela a requisição é considerada de preparação e não entra na validação.
 */
export function get(path, { token, operation } = {}) {
  return http.get(BASE_URL + path, {
    headers: headers(token),
    tags: operation ? { operation } : { operation: 'setup' },
  });
}

/** POST com corpo JSON. */
export function post(path, body, { token, operation } = {}) {
  return http.post(BASE_URL + path, JSON.stringify(body), {
    headers: headers(token),
    tags: operation ? { operation } : { operation: 'setup' },
  });
}

/**
 * Valida o status esperado (fluxo principal = 2XX) e o corpo da resposta.
 * Cada função de `bodyChecks` recebe o JSON da resposta e devolve true/false.
 * O resultado é gravado com a tag `operation`, usada no threshold de checks.
 */
export function checkResponse(res, operation, expectedStatus, bodyChecks = {}) {
  const checks = {
    [`status ${expectedStatus}`]: (r) => r.status === expectedStatus,
  };
  for (const [name, fn] of Object.entries(bodyChecks)) {
    checks[name] = (r) => {
      try {
        return fn(r.json());
      } catch (e) {
        return false;
      }
    };
  }
  return check(res, checks, { operation });
}
