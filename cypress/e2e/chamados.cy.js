// Testes automatizados Web - Cypress
// Rodar: suba a aplicação (npm start) e depois: npm run cy:run  (ou npm run cy:open)

describe('Central de Chamados - Web', () => {
  beforeEach(() => cy.resetarBanco());

  it('CT-WEB-01 deve fazer login e ver os próprios chamados', () => {
    cy.loginPelaTela('ana@email.com');
    cy.get('[data-cy=mensagem]').should('contain', 'Bem-vindo(a), Ana Souza');
    cy.get('[data-cy=nome-usuario]').should('contain', 'cliente');
    cy.get('[data-cy=lista-chamados] tr').should('have.length', 2);
  });

  it('CT-WEB-02 deve exibir erro com senha inválida', () => {
    cy.loginPelaTela('ana@email.com', 'errada');
    cy.get('[data-cy=mensagem]').should('have.class', 'erro').and('contain', 'E-mail ou senha inválidos');
  });

  it('CT-WEB-03 deve abrir um chamado pela tela', () => {
    cy.loginPelaTela('bruno@email.com');
    cy.get('[data-cy=ch-titulo]').type('Impressora travando');
    cy.get('[data-cy=ch-descricao]').type('A impressora trava ao imprimir PDF.');
    cy.get('[data-cy=ch-categoria]').select('Técnico');
    cy.get('[data-cy=ch-prioridade]').select('Alta');
    cy.get('[data-cy=btn-abrir-chamado]').click();

    cy.get('[data-cy=mensagem]').should('contain', 'aberto com sucesso');
    cy.get('[data-cy=lista-chamados]').should('contain', 'Impressora travando');
  });

  it('CT-WEB-04 atendente deve assumir e resolver um chamado', () => {
    cy.loginPelaTela('carla@suporte.com');
    cy.get('[data-cy=assumir-1]').click();
    cy.get('[data-cy=chamado-1]').should('contain', 'Em atendimento');

    cy.get('[data-cy=solucao-1]').type('Boleto reemitido com o valor correto.');
    cy.get('[data-cy=resolver-1]').click();
    cy.get('[data-cy=chamado-1]').should('contain', 'Resolvido');
  });
});
