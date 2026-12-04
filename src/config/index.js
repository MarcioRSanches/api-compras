const path = require('node:path');

const DEFAULT_JWT_SECRET = 'dev-secret-troque-em-producao';

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,

  jwt: {
    secret: process.env.JWT_SECRET || DEFAULT_JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    usingDefaultSecret: !process.env.JWT_SECRET,
  },

  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,

  // Popula usuários, produtos e compras de teste ao iniciar (SEED=false desativa).
  seed: process.env.SEED !== 'false',

  log: {
    dir: process.env.LOG_DIR || path.resolve(__dirname, '..', '..', 'logs'),
    // Nível gravado nos arquivos de log (error | warn | info | debug).
    fileLevel: process.env.LOG_LEVEL || 'debug',
    // Nível exibido no console.
    consoleLevel: process.env.LOG_CONSOLE_LEVEL || 'info',
  },
};

if (config.env === 'production' && config.jwt.usingDefaultSecret) {
  throw new Error('JWT_SECRET deve ser definido quando NODE_ENV=production');
}

module.exports = config;
