function errorHandler(err, req, res, next) {
  console.error(`[ERRO] ${req.method} ${req.url}:`, err.message);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    sucesso: false,
    erro: err.message || 'Erro interno no servidor.',
  });
}

module.exports = errorHandler;