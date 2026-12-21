# 05 Comunidade e e-mail: Tasks

**Design:** `.specs/project/ARCHITECTURE.md` §5.3 (esta feature não tem `design.md` próprio)
**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** Na primeira versão só a T28 (pronta). A T27 e a T29 (e-mail da semana) foram adiadas para a versão 2 (AD-022). Pré-requisito da Diglion: P3 (link do grupo, só o botão).

---

## Execution Plan

### Phase 1: Telas

```
T22 → T28
```

(T22 é da feature 03-site. O e-mail da semana, T27 e T29, está em "Adiadas" no fim deste arquivo.)

---

## Task Breakdown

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

## Dependency Check

| Tarefa | Depende de | Fluxo | Ok |
|---|---|---|---|
| T28 | T22 | T22 → T28 | sim |

## Test Co-location Validation

| Tarefa | Cria | Matriz exige | A tarefa diz | Ok |
|---|---|---|---|---|
| T28 | Componente de tela | e2e | e2e | sim |

---

## Adiadas para a versão 2 (AD-022)

Fora do lançamento, sem tarefa ativa. Os títulos abaixo não usam o formato de tarefa de propósito, para o `harness` não contá-los. Ao retomar, volte-os para `### Tn:`, com requisito NEWS-01 e NEWS-02 e status `pending`.

#### T27: Inscrição no e-mail da semana [P]

**What:** o módulo `comunidade`, com o comando `inscrever-email`, a porta `ListaDeEmail`, a implementação `ListaResend` com confirmação por e-mail e a rota `POST /v1/inscricoes`. Guarda só o e-mail e a data do aceite, tem limite contra robô e responde igual para e-mail novo ou repetido.
**Where:** `apps/api/src/modules/comunidade/*`
**Depends on:** T3, P4
**Before coding:** conferir no Resend se o plano da Diglion tem listas de contatos e qual é o limite (Q-11).
**Nota:** a documentação oficial do Resend (conferida em 2026-12-19) trata as listas como Segments (`POST /contacts` com `segments`), não documenta o comportamento de e-mail repetido e não tem confirmação por e-mail nativa. O "clique para confirmar" exige um e-mail de confirmação nosso com link assinado (uma rota a mais e um segredo).
**Done when:**
- Testes com o Resend simulado cobrem e-mail válido, inválido, repetido, Resend fora do ar e excesso de pedidos
- Todo e-mail enviado tem o link para sair
- A resposta é igual para e-mail novo e repetido
- `test:arch` passa (o módulo não importa nenhum outro)
**Tests:** unit (comando) + integration (rota e implementação) · **Gate:** API
**Commit:** `feat(comunidade): inscrição no e-mail da semana via resend`

#### T29: Formulário do e-mail

**What:** o formulário da página inicial, com uma Server Action que chama `POST /v1/inscricoes`, o aviso "confirme no e-mail" e uma frase dizendo para que o e-mail serve.
**Where:** `apps/web/components/comunidade/FormularioEmail.tsx`, `apps/web/app/acoes/inscrever.ts`
**Depends on:** T28, T27
**Done when:**
- No navegador, enviar mostra a confirmação
- Um erro mostra "tente em alguns minutos"
- Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): formulário do e-mail da semana`
