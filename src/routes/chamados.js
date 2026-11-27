const express = require('express');
const { db, criarChamado, SLA_HORAS } = require('../db');
const { autenticar } = require('../middleware/auth');

const router = express.Router();
router.use(autenticar);

const CATEGORIAS = ['Financeiro', 'Técnico', 'Comercial'];
const PRIORIDADES = Object.keys(SLA_HORAS);
const MAX_ATIVOS = 3;

// RN06 - Transições de status permitidas e quem pode fazê-las (RN07)
const TRANSICOES = {
  'Aberto': { 'Em atendimento': 'atendente' },
  'Em atendimento': { 'Resolvido': 'atendente' },
  'Resolvido': { 'Encerrado': 'cliente', 'Em atendimento': 'cliente' },
  'Encerrado': {}
};

function podeVer(usuario, chamado) {
  return usuario.perfil === 'atendente' || chamado.clienteId === usuario.id;
}

// RN08 - Cliente vê só os seus chamados; atendente vê todos
router.get('/', (req, res) => {
  let lista = req.usuario.perfil === 'atendente'
    ? db.chamados
    : db.chamados.filter(c => c.clienteId === req.usuario.id);
  if (req.query.status) lista = lista.filter(c => c.status === req.query.status);
  res.json(lista);
});

router.get('/:id', (req, res) => {
  const chamado = db.chamados.find(c => c.id === Number(req.params.id));
  if (!chamado || !podeVer(req.usuario, chamado)) {
    return res.status(404).json({ mensagem: 'Chamado não encontrado' });
  }
  res.json(chamado);
});

// RN03, RN04, RN05 - Abertura de chamado
router.post('/', (req, res) => {
  if (req.usuario.perfil !== 'cliente') {
    return res.status(403).json({ mensagem: 'Apenas clientes podem abrir chamados' });
  }
  const { titulo, descricao, categoria, prioridade } = req.body || {};
  const erros = [];
  if (!titulo || typeof titulo !== 'string' || titulo.trim().length < 5 || titulo.trim().length > 100) {
    erros.push('Título deve ter entre 5 e 100 caracteres');
  }
  if (!descricao || typeof descricao !== 'string' || descricao.trim().length < 10 || descricao.trim().length > 1000) {
    erros.push('Descrição deve ter entre 10 e 1000 caracteres');
  }
  if (!CATEGORIAS.includes(categoria)) erros.push(`Categoria deve ser uma de: ${CATEGORIAS.join(', ')}`);
  if (!PRIORIDADES.includes(prioridade)) erros.push(`Prioridade deve ser uma de: ${PRIORIDADES.join(', ')}`);
  if (erros.length) return res.status(400).json({ mensagem: 'Dados inválidos', erros });

  const ativos = db.chamados.filter(c => c.clienteId === req.usuario.id && c.status !== 'Encerrado').length;
  if (ativos >= MAX_ATIVOS) {
    return res.status(422).json({ mensagem: 'Limite de 3 chamados ativos atingido. Encerre um chamado para abrir outro.' });
  }

  const chamado = criarChamado({
    titulo: titulo.trim(), descricao: descricao.trim(), categoria, prioridade, clienteId: req.usuario.id
  });
  res.status(201).json(chamado);
});

// RN06, RN07, RN09 - Mudança de status
router.patch('/:id/status', (req, res) => {
  const chamado = db.chamados.find(c => c.id === Number(req.params.id));
  if (!chamado || !podeVer(req.usuario, chamado)) {
    return res.status(404).json({ mensagem: 'Chamado não encontrado' });
  }
  const { status, solucao, avaliacao } = req.body || {};
  const perfilExigido = (TRANSICOES[chamado.status] || {})[status];

  if (!perfilExigido) {
    return res.status(422).json({ mensagem: `Não é permitido mudar de "${chamado.status}" para "${status}"` });
  }
  if (perfilExigido !== req.usuario.perfil) {
    return res.status(403).json({ mensagem: `Somente o perfil ${perfilExigido} pode fazer essa mudança` });
  }

  if (status === 'Resolvido') {
    if (!solucao || typeof solucao !== 'string' || solucao.trim().length < 10) {
      return res.status(400).json({ mensagem: 'Informe a solução com no mínimo 10 caracteres' });
    }
    chamado.solucao = solucao.trim();
  }
  if (status === 'Encerrado') {
    if (!Number.isInteger(avaliacao) || avaliacao < 1 || avaliacao > 5) {
      return res.status(400).json({ mensagem: 'Avaliação deve ser um número inteiro de 1 a 5' });
    }
    chamado.avaliacao = avaliacao;
  }
  if (status === 'Em atendimento' && req.usuario.perfil === 'atendente') {
    chamado.atendenteId = req.usuario.id;
  }

  chamado.status = status;
  chamado.atualizadoEm = new Date().toISOString();
  res.json(chamado);
});

module.exports = router;
