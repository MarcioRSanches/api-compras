const { Router } = require('express');
const authenticate = require('../middlewares/authenticate');
const purchaseService = require('../services/purchaseService');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const log = createLogger('controllers');

const router = Router();

// POST /purchases — protegido por JWT
router.post('/purchases', authenticate, async (req, res) => {
  log.debug('POST /purchases recebido', { userId: req.user.id });
  const purchase = await purchaseService.create(req.user.id, req.body ?? {});
  log.info('Compra realizada', { userId: req.user.id, purchaseId: purchase.id, status: 201 });
  res.status(201).json(purchase);
});

// GET /purchases — protegido por JWT
router.get('/purchases', authenticate, async (req, res) => {
  log.debug('GET /purchases recebido', { userId: req.user.id });
  const purchases = await purchaseService.listByUser(req.user.id);
  res.status(200).json({ total: purchases.length, data: purchases });
});

// GET /purchases/:id — protegido por JWT
router.get('/purchases/:id', authenticate, async (req, res) => {
  const id = parseId(req.params.id);
  log.debug('GET /purchases/:id recebido', { userId: req.user.id, purchaseId: id });
  const purchase = await purchaseService.getByIdForUser(req.user.id, id);
  res.status(200).json(purchase);
});

module.exports = router;
