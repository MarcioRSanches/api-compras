// Cliente HTTP mínimo (fetch nativo do Node 18+) usado por todos os testes.
const { baseUrl, timeoutMs } = require('./env');

/**
 * @param {{method?: string, path: string, token?: string, body?: any}} options
 * @returns {Promise<{status:number, contentType:string|null, text:string, body:any, parseError:string|null}>}
 */
async function request({ method = 'GET', path, token, body }) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(baseUrl + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeoutMs),
  });

  const text = await res.text();
  let parsed;
  let parseError = null;
  if (text.length) {
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      parseError = e.message;
    }
  }
  return { status: res.status, contentType: res.headers.get('content-type'), text, body: parsed, parseError };
}

module.exports = { request };
