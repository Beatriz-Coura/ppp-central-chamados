const app = require('./app');

const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
  console.log(`Central de Chamados rodando em http://localhost:${PORTA}`);
  console.log(`Swagger disponível em http://localhost:${PORTA}/api-docs`);
});
