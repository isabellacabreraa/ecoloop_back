const apiKeyMiddleware = (req, res, next) => {
  const apiKey = req.headers['x-api-key'] || req.query.api_key;
  const validApiKey = process.env.API_KEY;

  if (!apiKey || apiKey !== validApiKey) {
    return res.status(401).json({
      erro: 'Acesso negado: API_KEY ausente ou inválida.'
    });
  }

  return next();
};

module.exports = apiKeyMiddleware;