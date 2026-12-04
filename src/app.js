const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./docs/swagger.json');
const healthController = require('./controllers/healthController');
const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');
const requestContext = require('./middlewares/requestContext');
const requestLogger = require('./middlewares/requestLogger');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(requestContext);
  app.use(requestLogger);
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (req, res) => {
    res.json({
      name: 'API de Compras',
      docs: '/api-docs',
      swagger: '/api-docs.json',
      health: '/health',
    });
  });

  // Documentação Swagger
  app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, { customSiteTitle: 'API de Compras' }));

  // Rotas e verbos são declarados dentro de cada controller.
  app.use(healthController);
  app.use(authController);
  app.use(productController);
  app.use(purchaseController);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
