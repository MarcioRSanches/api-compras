import { VUS, RAMP_UP, HOLD, P95_MS } from './config.js';

/**
 * Monta o `options` do k6 para uma operação da API:
 * sobe de 0 a VUS usuários em RAMP_UP, mantém por HOLD e valida o percentil 95.
 * O threshold usa a tag `operation`, então só as requisições da operação testada
 * contam (as chamadas de preparação do setup() ficam de fora).
 */
export function buildOptions(operation) {
  return {
    scenarios: {
      [operation]: {
        executor: 'ramping-vus',
        startVUs: 0,
        stages: [
          { duration: RAMP_UP, target: VUS },
          { duration: HOLD, target: VUS },
        ],
        // Deixa as requisições em andamento terminarem no fim do teste, em vez de abortá-las
        // (abortar contaria como falha de conexão, mesmo sem erro da API).
        gracefulStop: '30s',
        gracefulRampDown: '30s',
      },
    },
    thresholds: {
      [`http_req_duration{operation:${operation}}`]: [`p(95)<${P95_MS}`],
      [`http_req_failed{operation:${operation}}`]: ['rate==0'],
      [`checks{operation:${operation}}`]: ['rate==1'],
    },
    summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)'],
  };
}
