const { Router } = require('express');
const healthService = require('../services/healthService');
const { createLogger } = require('../utils/logger');

const log = createLogger('controllers');

const router = Router();

// GET /health — público; usado para saber se a API está de pé e saudável.
router.get('/health', async (req, res) => {
  const result = await healthService.check();
  const status = result.status === 'ok' ? 200 : 503;
  if (status !== 200) log.warn('Health check não saudável', { status, checks: result.checks });
  res.status(status).json(result);
});

module.exports = router;
