// Testes automatizados de API - Mocha + Chai + Supertest
// Rodar: npm test   (não precisa subir o servidor; o Supertest usa o app direto)
const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/app');
const { seed } = require('../../src/db');

async function login(email, senha = '123456') {
  const resp = await request(app).post('/api/login').send({ email, senha });
  return resp.body.token;
}

const chamadoValido = {
  titulo: 'Erro ao emitir nota',
  descricao: 'Ao clicar em emitir aparece erro 500.',
  categoria: 'Técnico',
  prioridade: 'Alta'
};

describe('Central de Chamados - API', () => {
  beforeEach(() => seed()); // cada teste começa com o banco no estado inicial

  describe('POST /api/login (RN02)', () => {
    it('CT-API-01 deve retornar token com credenciais válidas', async () => {
      const resp = await request(app).post('/api/login').send({ email: 'ana@email.com', senha: '123456' });
      expect(resp.status).to.equal(200);
      expect(resp.body).to.have.property('token').that.is.a('string');
      expect(resp.body.usuario).to.not.have.property('senhaHash');
    });

    it('CT-API-02 deve retornar 401 com senha inválida', async () => {
      const resp = await request(app).post('/api/login').send({ email: 'ana@email.com', senha: 'errada' });
      expect(resp.status).to.equal(401);
    });

    it('CT-API-03 deve bloquear o usuário na 4ª tentativa após 3 senhas erradas', async () => {
      for (let i = 0; i < 3; i++) {
        await request(app).post('/api/login').send({ email: 'ana@email.com', senha: 'errada' });
      }
      const resp = await request(app).post('/api/login').send({ email: 'ana@email.com', senha: '123456' });
      expect(resp.status).to.equal(423);
    });
  });

  describe('POST /api/usuarios (RN01)', () => {
    it('CT-API-04 deve cadastrar cliente com dados válidos', async () => {
      const resp = await request(app).post('/api/usuarios')
        .send({ nome: 'Maria Teste', email: 'maria@email.com', senha: '123456' });
      expect(resp.status).to.equal(201);
      expect(resp.body.perfil).to.equal('cliente');
    });

    it('CT-API-05 deve recusar e-mail já cadastrado (ignorando maiúsculas)', async () => {
      const resp = await request(app).post('/api/usuarios')
        .send({ nome: 'Ana Dois', email: 'ANA@email.com', senha: '123456' });
      expect(resp.status).to.equal(409);
    });

    it('CT-API-06 deve recusar senha com 5 caracteres (valor limite)', async () => {
      const resp = await request(app).post('/api/usuarios')
        .send({ nome: 'Maria', email: 'maria@email.com', senha: '12345' });
      expect(resp.status).to.equal(400);
    });
  });

  describe('POST /api/chamados (RN03, RN04, RN05)', () => {
    it('CT-API-07 deve abrir chamado e calcular prazo de 4h para prioridade Alta', async () => {
      const token = await login('bruno@email.com');
      const resp = await request(app).post('/api/chamados')
        .set('Authorization', `Bearer ${token}`).send(chamadoValido);
      expect(resp.status).to.equal(201);
      expect(resp.body.status).to.equal('Aberto');
      const horas = (new Date(resp.body.prazoAtendimento) - new Date(resp.body.criadoEm)) / 3600000;
      expect(horas).to.equal(4);
    });

    it('CT-API-08 deve impedir o 4º chamado ativo do mesmo cliente', async () => {
      const token = await login('ana@email.com'); // Ana já começa com 2 ativos
      const terceiro = await request(app).post('/api/chamados').set('Authorization', `Bearer ${token}`).send(chamadoValido);
      expect(terceiro.status).to.equal(201);
      const quarto = await request(app).post('/api/chamados').set('Authorization', `Bearer ${token}`).send(chamadoValido);
      expect(quarto.status).to.equal(422);
    });

    it('CT-API-09 deve impedir atendente de abrir chamado', async () => {
      const token = await login('carla@suporte.com');
      const resp = await request(app).post('/api/chamados').set('Authorization', `Bearer ${token}`).send(chamadoValido);
      expect(resp.status).to.equal(403);
    });

    it('CT-API-10 deve exigir autenticação', async () => {
      const resp = await request(app).post('/api/chamados').send(chamadoValido);
      expect(resp.status).to.equal(401);
    });
  });

  describe('PATCH /api/chamados/:id/status (RN06, RN07, RN09)', () => {
    it('CT-API-11 deve percorrer o fluxo completo até Encerrado', async () => {
      const cliente = await login('bruno@email.com');
      const atendente = await login('carla@suporte.com');
      const { body: novo } = await request(app).post('/api/chamados').set('Authorization', `Bearer ${cliente}`).send(chamadoValido);

      const passos = [
        [atendente, { status: 'Em atendimento' }],
        [atendente, { status: 'Resolvido', solucao: 'Reinstalado o driver da impressora.' }],
        [cliente, { status: 'Encerrado', avaliacao: 5 }]
      ];
      for (const [token, corpo] of passos) {
        const resp = await request(app).patch(`/api/chamados/${novo.id}/status`)
          .set('Authorization', `Bearer ${token}`).send(corpo);
        expect(resp.status, `transição para ${corpo.status}`).to.equal(200);
      }
    });

    it('CT-API-12 não deve permitir pular de Aberto para Resolvido', async () => {
      const atendente = await login('carla@suporte.com');
      const resp = await request(app).patch('/api/chamados/1/status')
        .set('Authorization', `Bearer ${atendente}`).send({ status: 'Resolvido', solucao: 'Solução qualquer aqui' });
      expect(resp.status).to.equal(422);
    });

    it('CT-API-13 deve recusar avaliação 6 ao encerrar (valor limite)', async () => {
      const cliente = await login('bruno@email.com');
      const resp = await request(app).patch('/api/chamados/3/status')
        .set('Authorization', `Bearer ${cliente}`).send({ status: 'Encerrado', avaliacao: 6 });
      expect(resp.status).to.equal(400);
    });
  });

  describe('GET /api/chamados (RN08)', () => {
    it('CT-API-14 cliente deve ver apenas os próprios chamados', async () => {
      const token = await login('ana@email.com');
      const resp = await request(app).get('/api/chamados').set('Authorization', `Bearer ${token}`);
      expect(resp.status).to.equal(200);
      expect(resp.body).to.have.length(2);
      resp.body.forEach(c => expect(c.clienteId).to.equal(1));
    });

    it('CT-API-15 cliente não deve acessar chamado de outro cliente', async () => {
      const token = await login('ana@email.com');
      const resp = await request(app).get('/api/chamados/3').set('Authorization', `Bearer ${token}`);
      expect(resp.status).to.equal(404);
    });
  });
});
