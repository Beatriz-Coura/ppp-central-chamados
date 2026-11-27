// Banco de dados em memória.
// Os dados vivem apenas enquanto a aplicação está rodando: ao reiniciar,
// tudo volta para o estado inicial (3 usuários e 3 chamados).
const bcrypt = require('bcryptjs');

const db = {
  usuarios: [],
  chamados: [],
  tentativasLogin: {}, // { email: { falhas, bloqueadoAte } }
  proximoIdUsuario: 1,
  proximoIdChamado: 1
};

const HORA = 60 * 60 * 1000;
const SLA_HORAS = { 'Alta': 4, 'Média': 24, 'Baixa': 72 };

function criarUsuario({ nome, email, senha, perfil = 'cliente' }) {
  const usuario = {
    id: db.proximoIdUsuario++,
    nome,
    email: email.toLowerCase(),
    senhaHash: bcrypt.hashSync(senha, 8),
    perfil,
    criadoEm: new Date().toISOString()
  };
  db.usuarios.push(usuario);
  return usuario;
}

function criarChamado({ titulo, descricao, categoria, prioridade, clienteId, status = 'Aberto' }) {
  const agora = new Date();
  const chamado = {
    id: db.proximoIdChamado++,
    titulo,
    descricao,
    categoria,
    prioridade,
    status,
    clienteId,
    atendenteId: null,
    solucao: null,
    avaliacao: null,
    prazoAtendimento: new Date(agora.getTime() + SLA_HORAS[prioridade] * HORA).toISOString(),
    criadoEm: agora.toISOString(),
    atualizadoEm: agora.toISOString()
  };
  db.chamados.push(chamado);
  return chamado;
}

function seed() {
  db.usuarios = [];
  db.chamados = [];
  db.tentativasLogin = {};
  db.proximoIdUsuario = 1;
  db.proximoIdChamado = 1;

  const ana = criarUsuario({ nome: 'Ana Souza', email: 'ana@email.com', senha: '123456' });
  const bruno = criarUsuario({ nome: 'Bruno Lima', email: 'bruno@email.com', senha: '123456' });
  const carla = criarUsuario({ nome: 'Carla Atendente', email: 'carla@suporte.com', senha: '123456', perfil: 'atendente' });

  criarChamado({ titulo: 'Boleto com valor errado', descricao: 'O boleto de novembro veio com valor diferente do contrato.', categoria: 'Financeiro', prioridade: 'Média', clienteId: ana.id });
  const c2 = criarChamado({ titulo: 'Sistema não abre', descricao: 'Ao acessar o portal aparece tela branca desde ontem.', categoria: 'Técnico', prioridade: 'Alta', clienteId: ana.id, status: 'Em atendimento' });
  c2.atendenteId = carla.id;
  const c3 = criarChamado({ titulo: 'Dúvida sobre plano', descricao: 'Gostaria de saber a diferença entre os planos Básico e Pro.', categoria: 'Comercial', prioridade: 'Baixa', clienteId: bruno.id, status: 'Resolvido' });
  c3.atendenteId = carla.id;
  c3.solucao = 'Enviamos por e-mail a tabela comparativa dos planos.';
}

seed();

module.exports = { db, seed, criarUsuario, criarChamado, SLA_HORAS };
