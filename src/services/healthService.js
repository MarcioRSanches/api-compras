const healthRepository = require('../repositories/healthRepository');
const { createLogger } = require('../utils/logger');

const log = createLogger('services');

const healthService = {
  /**
   * Verifica a saúde da API. `status` é "ok" quando todas as dependências
   * respondem e "unhealthy" caso alguma falhe (o controller devolve 503).
   */
  async check() {
    const checks = {};

    try {
      await healthRepository.ping();
      checks.database = { status: 'ok' };
    } catch (err) {
      log.error('health.check: banco indisponível', { err });
      checks.database = { status: 'unhealthy' };
    }

    const healthy = Object.values(checks).every((c) => c.status === 'ok');
    const memory = process.memoryUsage();

    return {
      status: healthy ? 'ok' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      memory: { rssMb: Math.round(memory.rss / 1024 / 1024), heapUsedMb: Math.round(memory.heapUsed / 1024 / 1024) },
      checks,
    };
  },
};

module.exports = healthService;
