const API = '/api';
let token = sessionStorage.getItem('token');
let usuario = JSON.parse(sessionStorage.getItem('usuario') || 'null');

const $ = (id) => document.getElementById(id);

function mostrarMensagem(texto, tipo = 'sucesso') {
  const el = $('mensagem');
  el.textContent = texto;
  el.className = tipo;
}

async function chamarApi(caminho, opcoes = {}) {
  const resp = await fetch(API + caminho, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined
  });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const detalhe = dados.erros ? ': ' + dados.erros.join('; ') : '';
    throw new Error((dados.mensagem || 'Erro inesperado') + detalhe);
  }
  return dados;
}

function atualizarTela() {
  const logado = Boolean(token && usuario);
  $('tela-acesso').classList.toggle('oculto', logado);
  $('tela-chamados').classList.toggle('oculto', !logado);
  $('usuario-logado').classList.toggle('oculto', !logado);
  if (logado) {
    document.querySelector('[data-cy="nome-usuario"]').textContent = `${usuario.nome} (${usuario.perfil})`;
    $('novo-chamado').classList.toggle('oculto', usuario.perfil !== 'cliente');
    carregarChamados();
  }
}

function celula(texto) {
  const td = document.createElement('td');
  td.textContent = texto;
  return td;
}

function botao(texto, cy, acao) {
  const b = document.createElement('button');
  b.className = 'secundario';
  b.textContent = texto;
  b.dataset.cy = cy;
  b.addEventListener('click', acao);
  return b;
}

async function mudarStatus(id, corpo) {
  try {
    await chamarApi(`/chamados/${id}/status`, { method: 'PATCH', body: corpo });
    mostrarMensagem(`Chamado #${id} atualizado para "${corpo.status}"`);
    carregarChamados();
  } catch (e) {
    mostrarMensagem(e.message, 'erro');
  }
}

function acoesDoChamado(c) {
  const td = document.createElement('td');
  if (usuario.perfil === 'atendente' && c.status === 'Aberto') {
    td.append(botao('Assumir', `assumir-${c.id}`, () => mudarStatus(c.id, { status: 'Em atendimento' })));
  }
  if (usuario.perfil === 'atendente' && c.status === 'Em atendimento') {
    const input = document.createElement('input');
    input.placeholder = 'Solução';
    input.dataset.cy = `solucao-${c.id}`;
    td.append(input, botao('Resolver', `resolver-${c.id}`, () => mudarStatus(c.id, { status: 'Resolvido', solucao: input.value })));
  }
  if (usuario.perfil === 'cliente' && c.status === 'Resolvido') {
    const sel = document.createElement('select');
    sel.dataset.cy = `avaliacao-${c.id}`;
    sel.innerHTML = '<option value="">Nota</option>' + [1, 2, 3, 4, 5].map(n => `<option>${n}</option>`).join('');
    td.append(
      sel,
      botao('Encerrar', `encerrar-${c.id}`, () => mudarStatus(c.id, { status: 'Encerrado', avaliacao: Number(sel.value) })),
      botao('Reabrir', `reabrir-${c.id}`, () => mudarStatus(c.id, { status: 'Em atendimento' }))
    );
  }
  return td;
}

async function carregarChamados() {
  const filtro = $('filtro-status').value;
  try {
    const lista = await chamarApi('/chamados' + (filtro ? `?status=${encodeURIComponent(filtro)}` : ''));
    const corpo = $('lista-chamados');
    corpo.innerHTML = '';
    if (!lista.length) {
      const tr = document.createElement('tr');
      const td = celula('Nenhum chamado encontrado');
      td.colSpan = 7;
      tr.append(td);
      corpo.append(tr);
      return;
    }
    lista.forEach(c => {
      const tr = document.createElement('tr');
      tr.dataset.cy = `chamado-${c.id}`;
      tr.append(
        celula(c.id), celula(c.titulo), celula(c.categoria), celula(c.prioridade),
        celula(c.status), celula(new Date(c.prazoAtendimento).toLocaleString('pt-BR')),
        acoesDoChamado(c)
      );
      corpo.append(tr);
    });
  } catch (e) {
    mostrarMensagem(e.message, 'erro');
  }
}

$('form-login').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  try {
    const dados = await chamarApi('/login', {
      method: 'POST',
      body: { email: $('login-email').value, senha: $('login-senha').value }
    });
    token = dados.token;
    usuario = dados.usuario;
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('usuario', JSON.stringify(usuario));
    mostrarMensagem(`Bem-vindo(a), ${usuario.nome}!`);
    atualizarTela();
  } catch (e) {
    mostrarMensagem(e.message, 'erro');
  }
});

$('form-cadastro').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  try {
    await chamarApi('/usuarios', {
      method: 'POST',
      body: { nome: $('cad-nome').value, email: $('cad-email').value, senha: $('cad-senha').value }
    });
    mostrarMensagem('Cadastro realizado! Agora é só entrar.');
    ev.target.reset();
  } catch (e) {
    mostrarMensagem(e.message, 'erro');
  }
});

$('form-chamado').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  try {
    const c = await chamarApi('/chamados', {
      method: 'POST',
      body: {
        titulo: $('ch-titulo').value,
        descricao: $('ch-descricao').value,
        categoria: $('ch-categoria').value,
        prioridade: $('ch-prioridade').value
      }
    });
    mostrarMensagem(`Chamado #${c.id} aberto com sucesso`);
    ev.target.reset();
    carregarChamados();
  } catch (e) {
    mostrarMensagem(e.message, 'erro');
  }
});

$('filtro-status').addEventListener('change', carregarChamados);

$('btn-sair').addEventListener('click', () => {
  token = null;
  usuario = null;
  sessionStorage.clear();
  $('mensagem').className = 'oculto';
  atualizarTela();
});

atualizarTela();
