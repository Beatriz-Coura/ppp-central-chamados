# Relatório de Execução de Testes

| Item | Valor |
|---|---|
| Versão testada | 1.0.0 |
| Data da execução | 27/11/2026 |
| Executado por | Beatriz Silva |
| Ambiente | Aplicação local (Node.js, http://localhost:3000) + GitHub Actions |

## 1. Resumo

| Tipo | Planejados | Executados | Passaram | Falharam |
|---|---|---|---|---|
| Casos de teste manuais | 30 | 30 | 26 | 4 |
| Sessões exploratórias | 3 | 3 | - | 6 bugs encontrados |
| Automação de API (Mocha) | 15 | 15 | 15 | 0 |
| Automação Web (Cypress) | 4 | 4 | 4 | 0 |
| Performance (K6) | 1 | 1 | 1 | 0 |

**Bugs encontrados:** 6 (0 críticos, 0 altos, 2 médios, 4 baixos) - detalhes em [05-bugs.md](05-bugs.md).

## 2. Ambiente de execução

| Tipo de teste | Onde rodou |
|---|---|
| Aplicação | Local, em http://localhost:3000 |
| Casos de teste manuais e sessões exploratórias | Contra a aplicação local, pelo Swagger e pelo site |
| Automação de API (Mocha) | Na máquina local (`npm test`, 15/15) e no GitHub Actions |
| Automação Web (Cypress) | GitHub Actions. A instalação local do Cypress foi bloqueada pelo antivírus corporativo, que travou a extração do binário. |
| Performance (K6) | GitHub Actions |

A aplicação, os scripts de teste e os artefatos foram elaborados com apoio de IA (Claude), conforme orientação da mentoria para a criação da aplicação.

## 3. Resultado por caso de teste manual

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
| CT23 | ❌ Falhou | Reabriu, mas manteve a solução antiga - BUG-05 |
| CT24 | ✅ Passou | |
| CT25 | ❌ Falhou | BUG-03 |
| CT26 | ✅ Passou | |
| CT27 | ✅ Passou | |
| CT28 | ✅ Passou | |
| CT29 | ✅ Passou | |
| CT30 | ❌ Falhou | BUG-04 |

## 4. Automação

**API - `npm test`**

```
  15 passing (2s)
```

Executados no GitHub Actions (workflow *Testes automatizados*, execução #2), a cada push na branch `main`.

**Web - `npm run cy:run`** (Cypress 13.17, Electron headless)

```
  Central de Chamados - Web
    ✓ CT-WEB-01 deve fazer login e ver os próprios chamados (774ms)
    ✓ CT-WEB-02 deve exibir erro com senha inválida (661ms)
    ✓ CT-WEB-03 deve abrir um chamado pela tela (1849ms)
    ✓ CT-WEB-04 atendente deve assumir e resolver um chamado (1364ms)

  4 passing (5s)
```

**Performance - `k6 run performance/abertura-chamados.js`** (10 usuários virtuais, 40 s)

```
  THRESHOLDS
    http_req_duration  ✓ 'p(95)<500' p(95)=15.46ms
    http_req_failed    ✓ 'rate<0.01' rate=0.00%

  checks_succeeded...: 100.00% 915 out of 915
  http_req_duration..: avg=7.89ms med=8.53ms max=21.16ms p(90)=15.23ms p(95)=15.46ms
  http_req_failed....: 0.00%  0 out of 610
  http_reqs..........: 610    14.99/s
```

Os dois critérios de aceite do plano de testes foram atendidos com folga: o p95 ficou em 15 ms (meta: 500 ms) e não houve erros.

## 5. Análise e recomendações

- As regras críticas de **permissão e visibilidade (RN07, RN08)** e o **fluxo de status (RN06)** estão funcionando - não foi possível ver nem alterar chamados de outro cliente.
- Os defeitos se concentram em **validação de entrada** (espaços, IDs, campos ausentes) e em **tratamento de sessão no front-end**. Recomendo:
  1. Aplicar `trim()` em todos os campos de texto antes de validar (corrige BUG-01 e BUG-02).
  2. Tratar respostas 401 no front-end, limpando a sessão e voltando para o login (BUG-04).
  3. Validar `status` obrigatório e IDs inteiros antes das regras de negócio (BUG-03, BUG-06).
- **Performance:** com 10 usuários simultâneos, login e listagem respondem em menos de 25 ms. Ponto de atenção: como o banco é em memória, esse resultado não representa um banco de dados real.
- **Ambiente:** como o Cypress não instalou localmente, a automação foi para um pipeline de CI (GitHub Actions). Assim os testes rodam a cada push, independentemente da máquina.
- **Risco residual:** baixo para as funcionalidades principais; nenhum bug impede o uso.
