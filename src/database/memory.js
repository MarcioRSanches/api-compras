/**
 * Banco de dados em memória. Os dados existem apenas enquanto o processo estiver
 * rodando — nada para instalar e tudo é recriado (seed) a cada inicialização.
 *
 * Apenas a camada de Repositories deve acessar este módulo.
 */
const db = {
  users: new Map(),
  products: new Map(),
  purchases: new Map(),
  sequences: { users: 0, products: 0, purchases: 0 },
};

function nextId(table) {
  db.sequences[table] += 1;
  return db.sequences[table];
}

module.exports = { db, nextId };
