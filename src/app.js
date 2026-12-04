const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ projeto: 'Ecoloop API - Valinhos/SP', status: 'Online' });
});

app.use('/api', routes);

// Middleware global de tratamento de erros (sempre por último)
app.use(errorHandler);

module.exports = app;