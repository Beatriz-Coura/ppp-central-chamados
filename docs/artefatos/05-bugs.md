# Relatório de Bugs

Ambiente de todos os bugs: aplicação local (`npm start`), Node.js 22, Chrome, massa inicial (`POST /api/reset`).

| ID | Título | Severidade | Prioridade | Status |
|---|---|---|---|---|
| BUG-01 | Cadastro aceita nome composto apenas por espaços | Média | Alta | Aberto |
| BUG-02 | Cadastro aceita senha composta apenas por espaços | Baixa | Média | Aberto |
| BUG-03 | Alterar status sem o campo `status` retorna 422 com "undefined" na mensagem | Baixa | Baixa | Aberto |
| BUG-04 | Site mantém usuário "logado" após reinício do servidor, exibindo erro técnico | Média | Média | Aberto |
| BUG-05 | Chamado reaberto continua exibindo a solução anterior | Baixa | Média | Aberto |
| BUG-06 | `GET /chamados/1.0` retorna o chamado 1 (ID não inteiro é aceito) | Baixa | Baixa | Aberto |

---

## BUG-01 - Cadastro aceita nome composto apenas por espaços

- **Regra:** RN01 - nome obrigatório, de 2 a 100 caracteres
- **Caso de teste:** CT03
- **Severidade:** Média · **Prioridade:** Alta

**Passos para reproduzir**

1. Enviar `POST /api/usuarios` com:
   ```json
   { "nome": "   ", "email": "x1@email.com", "senha": "123456" }
   ```

**Resultado esperado:** 400 "Nome é obrigatório e deve ter entre 2 e 100 caracteres".

**Resultado obtido:** 201 - usuário criado com nome em branco. No site, o cabeçalho mostra apenas "(cliente)".

**Evidência:**
```
{"id":4,"nome":"   ","email":"x1@email.com","perfil":"cliente",...}  [201]
```

**Possível causa:** a validação usa `nome.length` sem remover os espaços (`trim`) antes.

---

## BUG-02 - Cadastro aceita senha composta apenas por espaços

- **Regra:** RN01 · **Caso de teste:** Charter 01
- **Severidade:** Baixa · **Prioridade:** Média

**Passos:** `POST /api/usuarios` com `{ "nome": "Xx", "email": "x2@email.com", "senha": "      " }` (6 espaços).

**Esperado:** 400 - senha sem nenhum caractere visível não deveria ser aceita.

**Obtido:** 201 - usuário criado.

---

## BUG-03 - Alterar status sem o campo `status` retorna mensagem com "undefined"

- **Regra:** RN06 · **Caso de teste:** CT25
- **Severidade:** Baixa · **Prioridade:** Baixa

**Passos**

1. Logar como Ana e copiar o token.
2. Enviar `PATCH /api/chamados/1/status` com corpo `{}`.

**Esperado:** 400 com mensagem clara, ex.: "O campo status é obrigatório".

**Obtido:** 422 `Não é permitido mudar de "Aberto" para "undefined"` - código HTTP inadequado (é erro de validação, não de regra) e mensagem com termo técnico.

---

## BUG-04 - Site mantém usuário "logado" após reinício do servidor

- **Caso de teste:** CT30 · Charter 03
- **Severidade:** Média · **Prioridade:** Média

**Passos**

1. No site, criar a conta "Maria Teste" (maria@email.com / 123456) e entrar.
2. Reiniciar o servidor (ou chamar `POST /api/reset`).
3. Recarregar a página.

**Esperado:** o site detecta a sessão inválida, volta para a tela de login e avisa "Sua sessão expirou, entre novamente".

**Obtido:** o cabeçalho continua mostrando "Maria Teste (cliente)", o formulário de abrir chamado fica visível, a lista vem vazia e aparece a mensagem técnica "Usuário do token não existe". Qualquer ação seguinte falha.

**Evidência:** ![BUG-04](evidencias/bug-04-sessao-apos-reinicio.png)

**Possível causa:** o front-end não trata a resposta 401 da API (não limpa o `sessionStorage` nem volta para o login).

---

## BUG-05 - Chamado reaberto continua exibindo a solução anterior

- **Regra:** RN06 · **Caso de teste:** CT23
- **Severidade:** Baixa · **Prioridade:** Média

**Passos**

1. Logar como Bruno (chamado #3 está Resolvido).
2. `PATCH /api/chamados/3/status` com `{ "status": "Em atendimento" }`.
3. `GET /api/chamados/3`.

**Esperado:** a solução anterior é limpa (ou movida para um histórico), já que o cliente indicou que o problema não foi resolvido.

**Obtido:** status "Em atendimento" e `solucao` ainda igual a "Enviamos por e-mail a tabela comparativa dos planos.", o que sugere que o chamado está resolvido.

---

## BUG-06 - ID não inteiro é aceito na consulta de chamado

- **Caso de teste:** Charter 02
- **Severidade:** Baixa · **Prioridade:** Baixa

**Passos:** logar como Ana e enviar `GET /api/chamados/1.0`.

**Esperado:** 400 "ID inválido" (ou 404).

**Obtido:** 200 com o chamado #1. O mesmo acontece no `PATCH /api/chamados/1.0/status`.
