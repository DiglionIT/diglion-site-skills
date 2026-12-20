# 05 Comunidade e e-mail: Tasks

**Design:** `.specs/project/ARCHITECTURE.md` §5.3 (esta feature não tem `design.md` próprio)
**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** Draft, a aprovar. Tarefas T27 a T29 (numeração global). Pré-requisitos da Diglion: P3 (link do grupo, só o botão) e P4 (Audience no Resend, T27).

---

## Execution Plan

### Phase 1: API e telas

```
T3 → T27 [P] ──────────┐
T22 → T28 → T29 ←──────┘   (T29 também depende da T27)
```

(T3 é da feature 01-base; T22 é da feature 03-site. A T27 pode começar logo depois do contrato. A T28 espera as telas prontas.)

---

## Task Breakdown

### T27: Inscrição no e-mail da semana [P]

**Status:** blocked
**Blocked:** faltam a lista e a chave do Resend (P4) e uma decisão do dono. A documentação oficial do Resend (conferida em 2026-12-19) trata as listas como Segments (`POST /contacts` com `segments`), não documenta o comportamento de e-mail repetido e não tem confirmação por e-mail nativa, então o "clique para confirmar" do spec exige um e-mail de confirmação nosso com link assinado (uma rota a mais e um segredo). Sem conta, não dá para conferir o plano nem o limite de contatos (Q-11).

**What:** o módulo `comunidade`, com:
- o comando `inscrever-email`;
- a porta `ListaDeEmail`;
- a implementação `ListaResend`, com confirmação por e-mail;
- a rota `POST /v1/inscricoes`.

Guarda só o e-mail e a data do aceite, tem limite contra robô e responde igual para e-mail novo ou repetido.
**Where:** `apps/api/src/modules/comunidade/*`
**Depends on:** T3, P4
**Before coding:** conferir no Resend se o plano da Diglion tem listas de contatos e qual é o limite de contatos (Q-11 no STATE.md).
**Requirement:** NEWS-01, NEWS-02
**Tools:** MCP: NONE · Skill: `security-audit`
**Done when:**
- [ ] Testes com o Resend simulado cobrem e-mail válido, inválido, repetido, Resend fora do ar e excesso de pedidos
- [ ] Todo e-mail enviado tem o link para sair
- [ ] A resposta é igual para e-mail novo e repetido
- [ ] `test:arch` passa (o módulo não importa nenhum outro)
**Tests:** unit (comando) + integration (rota e implementação) · **Gate:** API
**Commit:** `feat(comunidade): inscrição no e-mail da semana via resend`

---

### T28: Botão da comunidade nos cinco lugares

**Status:** done

**What:** um único botão "Comunidade", que lê o link de `GET /v1/site`. Ele aparece em cinco lugares: o bloco da página inicial, a página do item, o Meu kit, a busca sem resultado e o rodapé. Sem link preenchido, o botão não aparece.
**Where:** `apps/web/components/comunidade/BotaoComunidade.tsx`, `apps/web/app/page.tsx`, `apps/web/app/item/[id]/page.tsx`, `apps/web/app/meu-kit/page.tsx`, `apps/web/components/busca/*`, `apps/web/components/moldura/*`
**Depends on:** T22
**Requirement:** COM-01, COM-02, COM-03, COM-04, COM-05, COM-06
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] Com o link preenchido, os cinco lugares mostram o botão apontando para o grupo
- [ ] Sem link, nenhum aparece e nada quebra
- [ ] "Comunidade" no menu leva a `#comunidade`
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): botão da comunidade nos cinco lugares`

---

### T29: Formulário do e-mail

**Status:** blocked
**Blocked:** depende da T27.

**What:** o formulário da página inicial, com uma Server Action que chama `POST /v1/inscricoes`, o aviso "confirme no e-mail" e uma frase dizendo para que o e-mail serve.
**Where:** `apps/web/components/comunidade/FormularioEmail.tsx`, `apps/web/app/acoes/inscrever.ts`
**Depends on:** T28, T27
**Requirement:** NEWS-01
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] No navegador, enviar mostra a confirmação
- [ ] Um erro mostra "tente em alguns minutos"
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): formulário do e-mail da semana`

---

## Dependency Check

| Tarefa | Depende de | Fluxo | Ok |
|---|---|---|---|
| T27 | T3, P4 | T3 → T27 (P4 é pré-requisito da Diglion) | sim |
| T28 | T22 | T22 → T28 | sim |
| T29 | T28, T27 | {T28, T27} → T29 | sim |

## Test Co-location Validation

| Tarefa | Cria | Matriz exige | A tarefa diz | Ok |
|---|---|---|---|---|
| T27 | Módulo inteiro (comando, implementação e rota) | unit + integration | unit + integration | sim |
| T28 | Componente de tela | e2e | e2e | sim |
| T29 | Componente de tela | e2e | e2e | sim |
