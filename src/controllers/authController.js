const { Router } = require('express');
const authService = require('../services/authService');
const { createLogger } = require('../utils/logger');

const log = createLogger('controllers');

const router = Router();

// POST /auth/register — público
router.post('/auth/register', async (req, res) => {
  log.debug('POST /auth/register recebido');
  const user = await authService.register(req.body ?? {});
  log.info('Usuário cadastrado', { userId: user.id, status: 201 });
  res.status(201).json(user);
});

// POST /auth/login — público
router.post('/auth/login', async (req, res) => {
  log.debug('POST /auth/login recebido');
  const result = await authService.login(req.body ?? {});
  log.info('Login realizado', { userId: result.user.id, status: 200 });
  res.status(200).json(result);
});

module.exports = router;
