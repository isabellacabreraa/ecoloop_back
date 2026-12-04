const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const apiKeyMiddleware = require('./middlewares/apiKeyMiddleware');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ projeto: 'Ecoloop API - Valinhos/SP', status: 'Online' });
});

// Exige API_KEY em todas as rotas /api
app.use('/api', apiKeyMiddleware, routes);

app.use(errorHandler);

module.exports = app;