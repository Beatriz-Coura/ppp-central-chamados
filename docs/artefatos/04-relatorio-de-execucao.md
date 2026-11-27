# Relatório de Execução de Testes

| Item | Valor |
|---|---|
| Versão testada | 1.0.0 |
| Data da execução | 27/11/2026 |
| Executado por | Beatriz Silva |
| Ambiente | Local, Node.js, Chrome |

## 1. Resumo

| Tipo | Planejados | Executados | Passaram | Falharam |
|---|---|---|---|---|
| Casos de teste manuais | 30 | 30 | 26 | 4 |
| Sessões exploratórias | 3 | 3 | — | 6 bugs encontrados |
| Automação de API (Mocha) | 15 | 15 | 15 | 0 |
| Automação Web (Cypress) | 4 | _preencher_ | _preencher_ | _preencher_ |
| Performance (K6) | 1 | _preencher_ | _preencher_ | _preencher_ |

**Bugs encontrados:** 6 (0 críticos, 0 altos, 2 médios, 4 baixos) — detalhes em [05-bugs.md](05-bugs.md).

## 2. Resultado por caso de teste manual

| ID | Resultado | Observação |
|---|---|---|
| CT01 | ✅ Passou | |
| CT02 | ✅ Passou | |
| CT03 | ❌ Falhou | BUG-01 |
| CT04 | ✅ Passou | |
| CT05 | ✅ Passou | |
| CT06 | ✅ Passou | |
| CT07 | ✅ Passou | |
| CT08 | ✅ Passou | |
| CT09 | ✅ Passou | |
| CT10 | ✅ Passou | |
| CT11 | ✅ Passou | |
| CT12 | ✅ Passou | |
| CT13 | ✅ Passou | |
| CT14 | ✅ Passou | |
| CT15 | ✅ Passou | Alta = 4h, Média = 24h, Baixa = 72h |
| CT16 | ✅ Passou | |
| CT17 | ✅ Passou | |
| CT18 | ✅ Passou | |
| CT19 | ✅ Passou | |
| CT20 | ✅ Passou | |
| CT21 | ✅ Passou | |
| CT22 | ✅ Passou | |
| CT23 | ❌ Falhou | Reabriu, mas manteve a solução antiga — BUG-05 |
| CT24 | ✅ Passou | |
| CT25 | ❌ Falhou | BUG-03 |
| CT26 | ✅ Passou | |
| CT27 | ✅ Passou | |
| CT28 | ✅ Passou | |
| CT29 | ✅ Passou | |
| CT30 | ❌ Falhou | BUG-04 |

## 3. Automação

**API — `npm test`**

```
  15 passing (2s)
```

**Web — `npm run cy:run`:** _cole aqui o resumo do Cypress (quantos passaram, tempo total)._

**Performance — `k6 run performance/abertura-chamados.js`:** _cole aqui as linhas `http_req_duration` (p95) e `http_req_failed` e diga se os thresholds passaram (✓) ou falharam (✗)._

## 4. Análise e recomendações

- As regras críticas de **permissão e visibilidade (RN07, RN08)** e o **fluxo de status (RN06)** estão funcionando — não foi possível ver nem alterar chamados de outro cliente.
- Os defeitos se concentram em **validação de entrada** (espaços, IDs, campos ausentes) e em **tratamento de sessão no front-end**. Recomendo:
  1. Aplicar `trim()` em todos os campos de texto antes de validar (corrige BUG-01 e BUG-02).
  2. Tratar respostas 401 no front-end, limpando a sessão e voltando para o login (BUG-04).
  3. Validar `status` obrigatório e IDs inteiros antes das regras de negócio (BUG-03, BUG-06).
- **Risco residual:** baixo para as funcionalidades principais; nenhum bug impede o uso.
