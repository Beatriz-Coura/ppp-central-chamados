# Central de Chamados — Projeto de Portfólio Pessoal

Aplicação de **help desk** (API REST + site web) criada para praticar testes de software na Mentoria do Júlio de Lima. A aplicação foi gerada com apoio de IA; **o foco do projeto são os testes** — planejamento, execução, reporte de bugs e automação.

## O que a aplicação faz

| # | Funcionalidade | Quem usa |
|---|---|---|
| 1 | Cadastro de cliente | Visitante |
| 2 | Login | Cliente e atendente |
| 3 | Abertura de chamado | Cliente |
| 4 | Atendimento do chamado (assumir, resolver, encerrar, reabrir) | Atendente e cliente |

## Regras de negócio

| Código | Regra |
|---|---|
| RN01 | Cadastro: nome obrigatório (2 a 100 caracteres), e-mail válido e único (sem diferenciar maiúsculas), senha com no mínimo 6 caracteres. Todo cadastro pela tela/API gera perfil **cliente**. |
| RN02 | Após **3 tentativas de login inválidas seguidas**, o e-mail fica bloqueado por **15 minutos** (HTTP 423). |
| RN03 | Chamado: título de 5 a 100 caracteres, descrição de 10 a 1000, categoria `Financeiro`, `Técnico` ou `Comercial`, prioridade `Baixa`, `Média` ou `Alta`. |
| RN04 | O prazo de atendimento (SLA) é calculado pela prioridade: **Alta = 4h, Média = 24h, Baixa = 72h**. |
| RN05 | Um cliente pode ter no máximo **3 chamados ativos** (qualquer status diferente de Encerrado). |
| RN06 | Fluxo de status: `Aberto → Em atendimento → Resolvido → Encerrado`. De `Resolvido` o cliente pode reabrir (volta para `Em atendimento`). Nenhuma outra transição é permitida. |
| RN07 | Só **cliente** abre chamado. Só **atendente** assume e resolve. Só o **cliente dono** encerra ou reabre. |
| RN08 | Cliente vê apenas os próprios chamados; atendente vê todos. |
| RN09 | Para resolver é obrigatório informar a solução (mín. 10 caracteres). Para encerrar é obrigatório avaliar o atendimento com nota inteira de 1 a 5. |

## Dados pré-cadastrados

O banco é **em memória**: ao reiniciar a aplicação tudo volta a este estado.

| Nome | E-mail | Senha | Perfil |
|---|---|---|---|
| Ana Souza | ana@email.com | 123456 | cliente (2 chamados ativos) |
| Bruno Lima | bruno@email.com | 123456 | cliente (1 chamado Resolvido) |
| Carla Atendente | carla@suporte.com | 123456 | atendente |

Chamados: #1 *Boleto com valor errado* (Ana, Aberto), #2 *Sistema não abre* (Ana, Em atendimento), #3 *Dúvida sobre plano* (Bruno, Resolvido).

## Como instalar e executar

Pré-requisito: [Node.js 18+](https://nodejs.org).

```bash
npm install
npm start
```

- Site: http://localhost:3000
- Swagger (documentação e teste da API): http://localhost:3000/api-docs
- `POST /api/reset` volta o banco ao estado inicial (usado pelos testes automatizados).

## Testes

| Tipo | Ferramenta | Onde | Como rodar |
|---|---|---|---|
| API | Mocha + Chai + Supertest | `test/api` | `npm test` (não precisa subir o servidor) |
| Web | Cypress | `cypress/e2e` | `npm start` em um terminal e `npm run cy:run` em outro |
| Performance | K6 | `performance` | `npm start` e depois `k6 run performance/abertura-chamados.js` ([instalar K6](https://grafana.com/docs/k6/latest/set-up/install-k6/)) |

Os três rodam também no GitHub Actions a cada push (`.github/workflows/ci.yml`).

## Artefatos de teste

Todos em [`docs/artefatos`](docs/artefatos):

- [Plano de testes](docs/artefatos/01-plano-de-testes.md)
- [Casos de teste](docs/artefatos/02-casos-de-teste.md)
- [Test charters (testes exploratórios)](docs/artefatos/03-test-charters.md)
- [Relatório de execução](docs/artefatos/04-relatorio-de-execucao.md)
- [Bugs encontrados](docs/artefatos/05-bugs.md)

Os bugs também podem ser abertos na aba **Issues** do repositório.
