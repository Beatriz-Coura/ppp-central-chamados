# Plano de Testes - Central de Chamados

| Item | Descrição |
|---|---|
| Projeto | Central de Chamados (API REST + Web) |
| Responsável | Beatriz Silva |
| Versão do plano | 1.0 |
| Período de execução | 27/11/2026 |

## 1. Objetivo

Verificar se a Central de Chamados atende às 9 regras de negócio descritas no README, encontrar defeitos antes do "lançamento" e criar uma base de testes automatizados de API, web e performance.

## 2. Escopo

**Dentro do escopo**

- Funcionalidades: cadastro, login, abertura de chamado e atendimento do chamado (mudança de status).
- Interfaces: API REST (via Swagger e automação) e site web.
- Regras RN01 a RN09.
- Desempenho dos endpoints de login e listagem de chamados.

**Fora do escopo**

- Testes em dispositivos móveis e compatibilidade com navegadores além do Chrome.
- Segurança aprofundada (pentest) - apenas verificações básicas de autorização (RN07/RN08).
- Persistência real: o banco é em memória por definição do projeto.

## 3. Estratégia e técnicas

| Nível / tipo | Como | Técnicas aplicadas |
|---|---|---|
| Testes funcionais manuais (API e Web) | Casos de teste documentados em `02-casos-de-teste.md` | Partição de equivalência, análise de valor limite, tabela de decisão (perfis × ações), transição de estados (fluxo do chamado) |
| Testes exploratórios | Sessões com charter de 30 min em `03-test-charters.md` | Heurísticas de entradas inválidas, interrupção e sessão |
| Automação de API | Mocha + Chai + Supertest | Regressão das regras críticas |
| Automação Web | Cypress | Fluxos ponta a ponta (login, abertura, atendimento) |
| Performance | K6 | Teste de carga: 10 usuários virtuais por 40 s |

### Priorização (baseada em risco)

| Risco | Impacto | Probabilidade | Prioridade |
|---|---|---|---|
| Cliente ver chamado de outro cliente (RN08) | Alto | Média | Alta |
| Fluxo de status permitir transição inválida (RN06/RN07) | Alto | Média | Alta |
| Limite de chamados ativos não respeitado (RN05) | Médio | Média | Média |
| Validações de cadastro aceitarem dados ruins (RN01) | Médio | Alta | Média |
| Lentidão no login/listagem | Médio | Baixa | Baixa |

## 4. Ambiente

- Aplicação local: `npm start` → http://localhost:3000
- Node.js 18+, Google Chrome, Swagger UI, Cypress 13, K6
- Massa de dados: 3 usuários e 3 chamados pré-cadastrados; `POST /api/reset` reinicia a massa.

## 5. Critérios

**Entrada:** aplicação sobe sem erro, Swagger acessível, massa inicial carregada.

**Saída:**

- 100% dos casos de prioridade Alta executados.
- Nenhum bug de severidade Crítica ou Alta aberto.
- Automação de API, Web e performance executando com sucesso.
- Performance: p95 < 500 ms e taxa de erro < 1%.

**Suspensão:** aplicação não sobe ou login indisponível (bloqueia todos os demais testes).

## 6. Entregáveis

Plano de testes, casos de teste, test charters, relatório de execução, relatório de bugs (arquivo + Issues do GitHub), scripts automatizados e relatório do K6.

## 7. Esforço estimado por atividade

Estimativa de esforço para um ciclo completo de testes desta aplicação (referência para planejamento de próximos ciclos).

| Atividade | Esforço estimado |
|---|---|
| Criação da aplicação | 1 dia |
| Planejamento e casos de teste | 0,5 dia |
| Execução manual e exploratória | 1 dia |
| Reporte de bugs | 0,5 dia |
| Automação API / Web / Performance | 2 dias |
| Relatório final | 0,5 dia |
