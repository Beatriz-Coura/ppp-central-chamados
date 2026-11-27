# Test Charters — Testes Exploratórios

Formato: *Explorar* (alvo) *com* (recursos) *para descobrir* (informação). Sessões de 30 minutos.

---

## Charter 01 — Entradas inválidas no cadastro

| Campo | Conteúdo |
|---|---|
| Missão | Explorar o **cadastro** com **entradas incomuns (espaços, números, tipos errados, limites)** para descobrir **dados ruins sendo aceitos** |
| Duração | 30 min |
| Área | `POST /api/usuarios` (Swagger) e formulário "Criar conta" |
| Heurísticas | Campos em branco vs. só espaços; tipos errados (número no lugar de texto); limites de tamanho; maiúsculas/minúsculas |

**Anotações da sessão**

- Nome numérico (`12345` como número) → 400. OK.
- E-mail com espaços antes/depois → 400 "E-mail inválido". Aceitável, mas poderia remover os espaços automaticamente (sugestão de melhoria).
- Nome só com espaços → **201, usuário criado sem nome visível** → BUG-01.
- Senha com 6 espaços → **201** → BUG-02.

**Bugs:** BUG-01, BUG-02 · **Dúvidas:** o e-mail deveria ser "aparado" (trim) automaticamente?

---

## Charter 02 — Fluxo de status e permissões

| Campo | Conteúdo |
|---|---|
| Missão | Explorar a **mudança de status** com **os 3 perfis e corpos de requisição incompletos** para descobrir **transições indevidas ou mensagens confusas** |
| Duração | 30 min |
| Área | `PATCH /api/chamados/{id}/status` |
| Heurísticas | Pular estados; voltar estados; repetir a mesma ação; omitir campos; usar o chamado de outro cliente |

**Anotações da sessão**

- Pular de Aberto para Resolvido → 422. OK.
- Cliente de outro chamado → 404 (não revela que o chamado existe). OK.
- Corpo vazio `{}` → **422 "Não é permitido mudar de "Aberto" para "undefined""** → BUG-03.
- Reabrir chamado resolvido → status volta para Em atendimento, mas **a solução anterior continua gravada** → BUG-05.
- `GET /chamados/1.0` retorna o chamado 1 → BUG-06.

---

## Charter 03 — Sessão no site

| Campo | Conteúdo |
|---|---|
| Missão | Explorar a **sessão do usuário no site** com **recarregamentos, logout e reinício do servidor** para descobrir **estados inconsistentes de login** |
| Duração | 30 min |
| Área | Site web |
| Heurísticas | Interrupção (reiniciar servidor no meio do uso); recarregar página; voltar no navegador |

**Anotações da sessão**

- Recarregar a página mantém o usuário logado (sessionStorage). OK.
- "Sair" limpa a sessão. OK.
- Após reiniciar o servidor, um usuário cadastrado na sessão anterior **continua vendo a área logada**, com a mensagem técnica "Usuário do token não existe" e a lista vazia → BUG-04.
