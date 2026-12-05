// Configuração compartilhada pelos scripts de performance.
// Valores podem ser sobrescritos com `k6 run -e NOME=valor`.

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Usuário criado pelo seed da API (dados de teste públicos, veja o README).
export const USER = {
  email: __ENV.USER_EMAIL || 'ana@teste.com',
  password: __ENV.USER_PASSWORD || 'Senha@123',
};

// Perfil de carga pedido pelo cliente.
export const VUS = Number(__ENV.VUS) || 50; // usuários virtuais simultâneos
export const RAMP_UP = __ENV.RAMP_UP || '5s'; // tempo de subida até o total de VUs
export const HOLD = __ENV.HOLD || '20s'; // tempo mantendo os 50 VUs após a subida
export const P95_MS = Number(__ENV.P95_MS) || 200; // threshold: p(95) < 200 ms

// Pausa entre iterações de um mesmo usuário virtual (segundos).
export const THINK_TIME = Number(__ENV.THINK_TIME) || 1;
