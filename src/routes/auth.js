const express = require('express');
const bcrypt = require('bcryptjs');
const { db, criarUsuario } = require('../db');
const { gerarToken } = require('../middleware/auth');

const router = express.Router();

const MAX_TENTATIVAS = 3;
const BLOQUEIO_MS = 15 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function semSenha(u) {
  const { senhaHash, ...resto } = u;
  return resto;
}

// RN01 - Cadastro de cliente
router.post('/usuarios', (req, res) => {
  const { nome, email, senha } = req.body || {};
  const erros = [];
  if (!nome || typeof nome !== 'string' || nome.length < 2 || nome.length > 100) {
    erros.push('Nome é obrigatório e deve ter entre 2 e 100 caracteres');
  }
  if (!email || !EMAIL_REGEX.test(email)) erros.push('E-mail inválido');
  if (!senha || typeof senha !== 'string' || senha.length < 6) erros.push('Senha deve ter no mínimo 6 caracteres');
  if (erros.length) return res.status(400).json({ mensagem: 'Dados inválidos', erros });

  if (db.usuarios.some(u => u.email === email.toLowerCase())) {
    return res.status(409).json({ mensagem: 'E-mail já cadastrado' });
  }
  const usuario = criarUsuario({ nome, email, senha });
  return res.status(201).json(semSenha(usuario));
});

// RN02 - Login com bloqueio após 3 tentativas inválidas
router.post('/login', (req, res) => {
  const { email, senha } = req.body || {};
  if (!email || !senha) return res.status(400).json({ mensagem: 'E-mail e senha são obrigatórios' });

  const chave = String(email).toLowerCase();
  const registro = db.tentativasLogin[chave] || { falhas: 0, bloqueadoAte: null };

  if (registro.bloqueadoAte && Date.now() < registro.bloqueadoAte) {
    return res.status(423).json({ mensagem: 'Usuário bloqueado por excesso de tentativas. Tente novamente em 15 minutos.' });
  }

  const usuario = db.usuarios.find(u => u.email === chave);
  if (!usuario || !bcrypt.compareSync(String(senha), usuario.senhaHash)) {
    registro.falhas += 1;
    if (registro.falhas >= MAX_TENTATIVAS) {
      registro.bloqueadoAte = Date.now() + BLOQUEIO_MS;
      registro.falhas = 0;
    }
    db.tentativasLogin[chave] = registro;
    return res.status(401).json({ mensagem: 'E-mail ou senha inválidos' });
  }

  delete db.tentativasLogin[chave];
  return res.status(200).json({ token: gerarToken(usuario), usuario: semSenha(usuario) });
});

module.exports = router;
