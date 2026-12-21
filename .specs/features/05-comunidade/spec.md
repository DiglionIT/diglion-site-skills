# 05 Comunidade e e-mail da semana: Specification

**Escopo:** Medium · **Etapa:** 5 (Comunidade e e-mail) · **Tarefas:** T28 (T27 e T29, o e-mail da semana, adiadas para a versão 2: AD-022)
**Módulo:** `comunidade` (API) e componentes de comunidade na web · **Fonte:** [ARCHITECTURE.md](../../project/ARCHITECTURE.md) §5.3 · **Decisões:** AD-003, AD-008, AD-022 · **Pré-requisitos:** P3 (link do grupo); P4 (Audience no Resend) só na versão 2

> **Escopo do lançamento (AD-022):** só o grupo do WhatsApp. As histórias do e-mail da semana (NEWS-01 e NEWS-02) ficam adiadas para a versão 2 e continuam escritas abaixo.

## Problem Statement

O site é aberto, sem login. No lugar do login, duas formas de a pessoa continuar perto da Diglion, ambas opcionais e nunca travando o uso: o grupo da Comunidade Diglion no WhatsApp, onde tira dúvida, sugere skill nova e mostra o que construiu, e o e-mail das 3 skills da semana, para quem prefere só receber. As dúvidas e sugestões do grupo viram itens e kits novos.

## Goals

- [ ] Um único botão "Comunidade", que lê o link de `GET /v1/site`, nos cinco lugares certos
- [ ] (Versão 2) Cadastro só com e-mail, sem senha, com confirmação por e-mail e saída com um clique
- [ ] (Versão 2) Nada guardado além do e-mail e da data do aceite (LGPD)
- [ ] Sem link do grupo, o botão some e nada quebra

## Out of Scope

| Feature | Reason |
|---|---|
| Login e senha | Decisão AD-003 |
| Comentários e nota no site | A conversa é no grupo |
| Formulário próprio de sugestão | CAT-08, só se o grupo não der conta |
| Cadastro no e-mail da semana (NEWS-01, NEWS-02) | Versão 2 (AD-022): o lançamento sai só com o grupo do WhatsApp |
| E-mail da semana montado por agente | NEWS-03, depois; a aprovação antes de sair continua com a Diglion |
| Banco de dados | Os e-mails ficam no Resend |

---

## User Stories

### Versão 2 (adiado, AD-022): Inscrição no e-mail da semana (API) (NEWS-01, NEWS-02)

**User Story:** Como visitante, quero receber as 3 skills da semana só com o meu e-mail, e sair quando quiser.

**Acceptance Criteria:**

1. WHEN `POST /v1/inscricoes` recebe um e-mail válido THEN a API SHALL enviá-lo à Audience do Resend com confirmação por e-mail (a pessoa clica para confirmar), por meio do comando `inscrever-email` e da porta `ListaDeEmail` (implementação `ListaResend`).
2. WHEN o e-mail é inválido THEN a API SHALL responder com erro de validação em `problem+json`.
3. WHEN o e-mail é novo ou já está na lista THEN a resposta SHALL ser igual nos dois casos e a API SHALL NOT duplicar a inscrição.
4. WHEN a API guarda dado THEN SHALL guardar só o e-mail e a data do aceite (LGPD), no Resend.
5. WHEN há excesso de pedidos THEN a API SHALL aplicar limite contra robô.
6. WHEN o Resend está fora do ar THEN a API SHALL NOT guardar nada e SHALL pedir para tentar depois.
7. WHEN qualquer e-mail é enviado THEN SHALL ter o link para sair da lista com um clique.
8. WHEN o módulo é escrito THEN `comunidade` SHALL NOT conhecer o catálogo nem o MCP.
9. WHEN a T27 começa THEN SHALL ser conferido na documentação oficial se o plano da Diglion tem listas de contatos e qual é o limite de contatos.

**Independent Test:** Com o Resend simulado: e-mail válido, inválido, repetido, Resend fora do ar e excesso de pedidos; todo e-mail enviado tem o link para sair.

---

### P1: Comunidade nos cinco lugares MVP (COM-01 a COM-06)

**User Story:** Como visitante, quero ver o convite para a comunidade onde mais preciso dele, sem que isso me trave.

**Acceptance Criteria:**

1. WHEN a página inicial é aberta THEN SHALL mostrar o bloco "A curadoria não para", com a opção de entrar no grupo do WhatsApp da Comunidade Diglion (COM-01). A segunda opção, receber o e-mail das 3 skills da semana, entra na versão 2 (AD-022).
2. WHEN o menu ou o rodapé é visto THEN SHALL existir "Comunidade", com endereço próprio (`#comunidade`) para usar na bio do Instagram (COM-02).
3. WHEN a página de um item é aberta THEN SHALL existir a caixa "Ficou com dúvida? Pergunte no grupo" (COM-03).
4. WHEN o Meu kit é aberto THEN SHALL existir a caixa "Instalou? Mostre no grupo"; o que for bom vira post e entra nos kits (COM-04).
5. WHEN a busca não acha resultado THEN SHALL mostrar "Conhece uma skill boa que não está aqui? Sugira na comunidade", e a comunidade vira fonte de curadoria no lugar do formulário do CAT-08 (COM-05).
6. WHEN o botão é montado THEN o link do grupo SHALL vir de um lugar só (configuração, `GET /v1/site`), para trocar sem mexer nas páginas (COM-06).
7. WHEN o link do grupo não está preenchido THEN o botão SHALL NOT aparecer em nenhum dos cinco lugares e nada SHALL quebrar.

**Independent Test:** Com o link preenchido, os cinco lugares mostram o botão apontando para o grupo; sem link, nenhum aparece e nada quebra.

---

### Versão 2 (adiado, AD-022): Formulário do e-mail da semana (web) (NEWS-01)

**User Story:** Como visitante, quero me cadastrar na página inicial sabendo para que o meu e-mail serve.

**Acceptance Criteria:**

1. WHEN o formulário da página inicial é enviado THEN uma Server Action SHALL chamar `POST /v1/inscricoes`.
2. WHEN o envio dá certo THEN SHALL mostrar o aviso "confirme no e-mail".
3. WHEN o formulário é exibido THEN SHALL trazer uma frase dizendo para que o e-mail serve.
4. WHEN o envio dá erro THEN SHALL mostrar "tente em alguns minutos".

**Independent Test:** No navegador, enviar mostra a confirmação, e um erro mostra "tente em alguns minutos".

---

### P3: E-mail da semana montado por agente (depois)

**Acceptance Criteria:**

1. WHEN uma semana fecha THEN um agente SHALL montar o e-mail a partir dos itens novos e revisados do catálogo, e a Diglion SHALL aprovar antes de sair (NEWS-03). Fica para depois do lançamento.

---

## Edge Cases

- WHEN o navegador ou a rede falha no envio do formulário THEN a tela SHALL mostrar o erro sem travar o restante da página.
- WHEN o e-mail já está na lista THEN a resposta SHALL ser a mesma de um e-mail novo ("Confirme no e-mail que mandamos").

---

## Requirement Traceability

| ID | Story | Status |
|---|---|---|
| COM-01 | Bloco "A curadoria não para" na página inicial com a opção do grupo (e-mail na versão 2) | Verified |
| COM-02 | "Comunidade" no menu e no rodapé, com `#comunidade` | Verified |
| COM-03 | Caixa "Ficou com dúvida? Pergunte no grupo" na página do item | Verified |
| COM-04 | Caixa "Instalou? Mostre no grupo" no Meu kit | Verified |
| COM-05 | "Sugira na comunidade" na busca sem resultado | Verified |
| COM-06 | Link do grupo vindo de um lugar só | Verified |
| NEWS-01 | Cadastro só com e-mail, com confirmação e texto de para que serve | Deferred |
| NEWS-02 | Sair da lista com um clique, em todo e-mail | Deferred |
| NEWS-03 | E-mail da semana montado por agente, aprovado antes de sair | Deferred |

**Coverage:** 9 total.

## Success Criteria

- [ ] Com o link do grupo, os cinco lugares mostram o botão; sem link, nenhum aparece
- [ ] A inscrição funciona com o Resend simulado em todos os casos de erro
