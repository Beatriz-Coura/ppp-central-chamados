# Casos de Teste — Central de Chamados

Legenda das técnicas: **PE** = partição de equivalência · **VL** = valor limite · **TD** = tabela de decisão · **TE** = transição de estados · **ER** = erro/suposição de erro

Pré-condição geral: aplicação rodando com a massa inicial (`POST /api/reset`). Senha de todos os usuários da massa: `123456`.

## Cadastro (RN01)

| ID | Título | Técnica | Passos / dados | Resultado esperado | Prioridade |
|---|---|---|---|---|---|
| CT01 | Cadastro com dados válidos | PE | Nome "Maria Teste", e-mail maria@email.com, senha 123456 | 201, perfil `cliente` | Alta |
| CT02 | Nome com 1 caractere | VL | Nome "A" | 400 "Nome é obrigatório…" | Média |
| CT03 | Nome só com espaços | ER | Nome "&nbsp;&nbsp;&nbsp;" | 400 — nome vazio não pode ser aceito | Média |
| CT04 | E-mail já cadastrado com letras maiúsculas | PE | E-mail ANA@email.com | 409 "E-mail já cadastrado" | Alta |
| CT05 | Senha com 5 caracteres | VL | Senha 12345 | 400 | Alta |
| CT06 | Senha com 6 caracteres | VL | Senha 123456 | 201 | Alta |
| CT07 | Nome com 101 caracteres | VL | Nome com 101 letras | 400 | Baixa |

## Login (RN02)

| ID | Título | Técnica | Passos / dados | Resultado esperado | Prioridade |
|---|---|---|---|---|---|
| CT08 | Login válido | PE | ana@email.com / 123456 | 200 + token; web mostra "Bem-vindo(a), Ana Souza!" | Alta |
| CT09 | Senha inválida | PE | ana@email.com / errada | 401 "E-mail ou senha inválidos" | Alta |
| CT10 | Bloqueio após 3 erros | VL | 3× senha errada e depois senha correta | 4ª tentativa: 423 "Usuário bloqueado…" | Alta |

## Abertura de chamado (RN03, RN04, RN05, RN07)

| ID | Título | Técnica | Passos / dados | Resultado esperado | Prioridade |
|---|---|---|---|---|---|
| CT11 | Título com 4 caracteres | VL | Título "Abcd" | 400 | Média |
| CT12 | Título com 5 caracteres | VL | Título "Abcde" | 201 | Média |
| CT13 | Título com 101 / descrição com 1001 caracteres | VL | — | 400 | Baixa |
| CT14 | Categoria fora da lista | PE | Categoria "RH" | 400 | Média |
| CT15 | SLA por prioridade | PE | Abrir com Alta, Média e Baixa | Prazo = criação + 4h / 24h / 72h | Alta |
| CT16 | 4º chamado ativo | VL | Logar como Ana (2 ativos), abrir 2 chamados | 3º: 201 · 4º: 422 "Limite de 3 chamados ativos" | Alta |
| CT17 | Atendente tenta abrir chamado | TD | Logar como Carla e abrir chamado | 403 | Alta |

## Atendimento / status (RN06, RN07, RN09)

Diagrama de estados:

```
Aberto ──(atendente)──▶ Em atendimento ──(atendente + solução)──▶ Resolvido ──(cliente + nota)──▶ Encerrado
                              ▲                                        │
                              └──────────────(cliente reabre)──────────┘
```

Tabela de decisão (quem pode fazer cada transição):

| Transição | Cliente dono | Outro cliente | Atendente |
|---|---|---|---|
| Aberto → Em atendimento | 403 | 404 | ✅ 200 |
| Em atendimento → Resolvido | 403 | 404 | ✅ 200 |
| Resolvido → Encerrado | ✅ 200 | 404 | 403 |
| Resolvido → Em atendimento | ✅ 200 | 404 | 403 |

| ID | Título | Técnica | Passos / dados | Resultado esperado | Prioridade |
|---|---|---|---|---|---|
| CT18 | Fluxo completo | TE | Bruno abre → Carla assume → Carla resolve → Bruno encerra com nota 5 | Todas as transições 200; status final Encerrado | Alta |
| CT19 | Pular etapa | TE | Carla tenta Aberto → Resolvido no chamado #1 | 422 | Alta |
| CT20 | Cliente tenta assumir | TD | Ana tenta "Em atendimento" no #1 | 403 | Alta |
| CT21 | Resolver sem solução / com 9 caracteres | VL | Carla resolve #2 sem solução e com "123456789" | 400 nos dois casos | Média |
| CT22 | Avaliação 0 e 6 | VL | Bruno encerra #3 com nota 0 e 6 | 400 | Média |
| CT23 | Reabrir chamado resolvido | TE | Bruno reabre #3 | 200, status "Em atendimento", chamado volta a ficar sem solução definitiva | Média |
| CT24 | Alterar chamado Encerrado | TE | Encerrar #3 e tentar encerrar de novo | 422 | Média |
| CT25 | Requisição sem o campo status | ER | PATCH `/chamados/1/status` com `{}` | 400 com mensagem clara "status é obrigatório" | Baixa |

## Visibilidade (RN08)

| ID | Título | Técnica | Passos / dados | Resultado esperado | Prioridade |
|---|---|---|---|---|---|
| CT26 | Cliente lista chamados | PE | Logar como Ana e listar | Apenas #1 e #2 | Alta |
| CT27 | Cliente acessa chamado de outro | PE | Ana faz GET `/chamados/3` | 404 | Alta |
| CT28 | Atendente lista todos com filtro | PE | Carla filtra por status | Lista de todos os clientes filtrada | Média |

## Web — sessão

| ID | Título | Técnica | Passos / dados | Resultado esperado | Prioridade |
|---|---|---|---|---|---|
| CT29 | Sair | PE | Logar e clicar em "Sair" | Volta para a tela de login | Média |
| CT30 | Sessão após reinício do servidor | ER | Cadastrar e logar com novo usuário, reiniciar o servidor (ou `POST /api/reset`), recarregar a página | Usuário é levado para a tela de login com aviso de sessão expirada | Média |
