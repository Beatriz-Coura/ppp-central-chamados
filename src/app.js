const express = require('express');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { seed } = require('./db');

const app = express();
app.use(express.json());

app.use('/api', require('./routes/auth'));
app.use('/api/chamados', require('./routes/chamados'));

// Rota de apoio aos testes: volta o banco ao estado inicial
if (process.env.NODE_ENV !== 'production') {
  app.post('/api/reset', (req, res) => {
    seed();
    res.json({ mensagem: 'Banco reiniciado com os dados iniciais' });
  });
}

const swaggerDoc = YAML.load(path.join(__dirname, '..', 'docs', 'swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

app.use(express.static(path.join(__dirname, '..', 'public')));

// JSON inválido no corpo da requisição
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ mensagem: 'JSON inválido' });
  console.error(err);
  res.status(500).json({ mensagem: 'Erro interno' });
});

module.exports = app;
