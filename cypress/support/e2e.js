// Comandos customizados reutilizados nos testes web

// Volta o banco em memória ao estado inicial antes de cada teste
Cypress.Commands.add('resetarBanco', () => {
  cy.request('POST', '/api/reset');
});

Cypress.Commands.add('loginPelaTela', (email, senha = '123456') => {
  cy.visit('/');
  cy.get('[data-cy=login-email]').type(email);
  cy.get('[data-cy=login-senha]').type(senha, { log: false });
  cy.get('[data-cy=btn-entrar]').click();
});
