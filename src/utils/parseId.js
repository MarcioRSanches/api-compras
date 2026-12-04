const AppError = require('./AppError');

/** Converte um parâmetro de rota em inteiro positivo ou lança erro 400. */
function parseId(value, field = 'id') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.validation([{ field, message: 'Deve ser um inteiro positivo' }]);
  }
  return id;
}

module.exports = parseId;
