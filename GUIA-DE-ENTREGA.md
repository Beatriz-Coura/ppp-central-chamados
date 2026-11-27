# Guia de entrega - Projeto de Portfólio Pessoal (Beatriz)

O que o Júlio pediu na entrega: **link de um repositório público no GitHub** com a aplicação, os artefatos (plano, casos de teste, charters), a execução, os bugs, e **1 teste automatizado de API, 1 web e 1 de performance**. Tudo isso está no zip `ppp-central-chamados.zip`.

## 1. Rodar o projeto na sua máquina (15 min)

1. Instale o [Node.js LTS](https://nodejs.org) e o [Git](https://git-scm.com).
2. Descompacte o zip, abra a pasta no VS Code e, no terminal:
   ```bash
   npm install
   npm start
   ```
3. Abra http://localhost:3000 (site) e http://localhost:3000/api-docs (Swagger). Entre com `ana@email.com` / `123456`.

## 2. Rodar os testes automatizados

Em **outro** terminal (com o `npm start` rodando no primeiro):

```bash
npm test          # API - 15 testes
npm run cy:run    # Web - 4 testes (ou npm run cy:open para ver o navegador)
```

Performance: instale o K6 ([instruções](https://grafana.com/docs/k6/latest/set-up/install-k6/) - no Windows: `winget install k6`) e rode:

```bash
k6 run performance/abertura-chamados.js
```

**Depois, preencha** as linhas marcadas com _preencher_ em `docs/artefatos/04-relatorio-de-execucao.md` com os resultados do Cypress e do K6, e coloque seu período no plano de testes.

## 3. Publicar no GitHub

1. No GitHub, crie um repositório **público** chamado `ppp-central-chamados` (sem README).
2. Na pasta do projeto:
   ```bash
   git init
   git add .
   git commit -m "Central de Chamados: aplicação, artefatos e testes"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/ppp-central-chamados.git
   git push -u origin main
   ```
3. Aba **Actions**: o pipeline roda os 3 tipos de teste sozinho a cada push.
4. Aba **Issues**: abra uma issue para cada bug de `docs/artefatos/05-bugs.md` (copie e cole o texto). O Júlio sugeriu usar Issues/Wiki para os artefatos.
5. Envie o link do repositório na página de entrega.

## 4. Para conseguir explicar numa entrevista

O Júlio avisou que o recrutador pode perguntar "me explica essa linha". Antes de entregar, garanta que você sabe responder:

- **Por que valor limite no título?** A regra diz 5 a 100 → testei 4 (inválido), 5 (válido), 101 (inválido).
- **Por que tabela de decisão?** Porque o resultado depende de duas variáveis juntas: o perfil (cliente/atendente/outro cliente) e a transição pedida.
- **Por que transição de estados?** O chamado tem um ciclo de vida (Aberto → … → Encerrado), então testei caminhos válidos, pular etapa e voltar etapa.
- **No teste de API:** o `beforeEach(() => seed())` reinicia o banco para cada teste ser independente; o Supertest chama o app sem precisar subir o servidor.
- **No Cypress:** o `[data-cy=...]` é um seletor feito para testes, que não quebra se o visual mudar; `cy.resetarBanco()` garante a massa inicial.
- **No K6:** `stages` define a rampa de usuários virtuais; `thresholds` são os critérios de aceite (p95 < 500 ms e < 1% de erros) que vieram do plano de testes.
- **Como achei os bugs:** nas sessões exploratórias (charters), testando espaços, campos ausentes, IDs estranhos e reinício do servidor.

Sugestão: refaça você mesma alguns casos pelo Swagger e pelo site, e reescreva pelo menos um teste automatizado do zero - é isso que vai te dar segurança na entrevista.
