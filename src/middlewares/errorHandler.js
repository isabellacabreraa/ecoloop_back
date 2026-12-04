const errorHandler = (err, req, res, next) => {
  console.error('[Erro API Ecoloop]:', err.message || err);

  const status = err.statusCode || 500;
  return res.status(status).json({
    erro: err.message || 'Erro interno no servidor.'
  });
};

module.exports = errorHandler;