const jwt = require('jsonwebtoken');
const { db } = require('../db');

const SEGREDO = process.env.JWT_SECRET || 'segredo-ppp-central-chamados';

function gerarToken(usuario) {
  return jwt.sign({ id: usuario.id, perfil: usuario.perfil }, SEGREDO, { expiresIn: '1h' });
}

function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensagem: 'Token não informado' });
  }
  try {
    const payload = jwt.verify(token, SEGREDO);
    const usuario = db.usuarios.find(u => u.id === payload.id);
    if (!usuario) return res.status(401).json({ mensagem: 'Usuário do token não existe' });
    req.usuario = usuario;
    next();
  } catch (e) {
    return res.status(401).json({ mensagem: 'Token inválido ou expirado' });
  }
}

module.exports = { gerarToken, autenticar };
