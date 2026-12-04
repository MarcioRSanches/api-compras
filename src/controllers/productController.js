const { Router } = require('express');
const authenticate = require('../middlewares/authenticate');
const productService = require('../services/productService');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const log = createLogger('controllers');

const router = Router();

// GET /products — protegido por JWT
router.get('/products', authenticate, async (req, res) => {
  log.debug('GET /products recebido', { query: req.query });
  const products = await productService.list({ search: req.query.search });
  res.status(200).json({ total: products.length, data: products });
});

// GET /products/:id — protegido por JWT
router.get('/products/:id', authenticate, async (req, res) => {
  const id = parseId(req.params.id);
  log.debug('GET /products/:id recebido', { id });
  const product = await productService.getById(id);
  res.status(200).json(product);
});

module.exports = router;
