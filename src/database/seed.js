/**
 * Dados de teste. Passam pelos services/repositories reais, então senhas são
 * hasheadas, estoque é baixado pelas compras de exemplo e tudo gera log.
 */
const authService = require('../services/authService');
const purchaseService = require('../services/purchaseService');
const productRepository = require('../repositories/productRepository');
const { createLogger } = require('../utils/logger');

const log = createLogger('server');

const TEST_PASSWORD = 'Senha@123';

const USERS = [
  { name: 'Ana Souza', email: 'ana@teste.com', password: TEST_PASSWORD },
  { name: 'Bruno Lima', email: 'bruno@teste.com', password: TEST_PASSWORD },
];

const PRODUCTS = [
  { name: 'Arroz Branco 5kg', description: 'Arroz agulhinha tipo 1', price: 27.9, stock: 50 },
  { name: 'Feijão Carioca 1kg', description: 'Feijão carioca tipo 1', price: 8.49, stock: 80 },
  { name: 'Macarrão Espaguete 500g', description: 'Massa de sêmola', price: 4.99, stock: 120 },
  { name: 'Leite Integral 1L', description: 'Leite UHT integral', price: 5.79, stock: 100 },
  { name: 'Café Torrado 500g', description: 'Café torrado e moído', price: 18.9, stock: 5 },
  { name: 'Açúcar Refinado 1kg', description: 'Açúcar refinado', price: 4.69, stock: 70 },
  { name: 'Óleo de Soja 900ml', description: 'Óleo de soja refinado', price: 7.59, stock: 60 },
  { name: 'Sabão em Pó 1kg', description: 'Sabão em pó para roupas', price: 14.9, stock: 40 },
  { name: 'Papel Higiênico 12 rolos', description: 'Folha dupla neutra', price: 21.5, stock: 30 },
  { name: 'Detergente Líquido 500ml', description: 'Detergente neutro (sem estoque, para testes)', price: 2.49, stock: 0 },
];

async function seed() {
  log.info('Populando banco em memória com dados de teste');

  const users = [];
  for (const data of USERS) {
    users.push(await authService.register(data));
  }
  const [ana, bruno] = users;

  for (const data of PRODUCTS) {
    await productRepository.create(data);
  }

  // Compras de exemplo (baixam o estoque normalmente).
  await purchaseService.create(ana.id, {
    items: [
      { productId: 1, quantity: 2 }, // Arroz
      { productId: 2, quantity: 3 }, // Feijão
      { productId: 4, quantity: 6 }, // Leite
    ],
  });
  await purchaseService.create(ana.id, {
    items: [
      { productId: 5, quantity: 1 }, // Café
      { productId: 6, quantity: 2 }, // Açúcar
    ],
  });
  await purchaseService.create(bruno.id, {
    items: [
      { productId: 8, quantity: 1 }, // Sabão em pó
      { productId: 9, quantity: 2 }, // Papel higiênico
    ],
  });

  log.info('Seed concluído', { users: USERS.length, products: PRODUCTS.length, purchases: 3 });
}

module.exports = seed;
