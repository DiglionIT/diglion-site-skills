# 03 Site: Tasks

**Design:** `.specs/project/ARCHITECTURE.md` §6 e `.specs/project/DESIGN-SYSTEM.md` (esta feature não tem `design.md` próprio)
**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** Draft, a aprovar. Tarefas T15 a T23 (numeração global).

Todas as telas usam as skills `frontend-design` e `impeccable`. Cada uma é conferida no navegador nos dois temas e testada contra a API simulada (Prism, a partir do contrato). As telas vão **uma de cada vez**, porque o teste ponta a ponta divide o mesmo servidor.

---

## Execution Plan

### Phase 1: Telas em fila (Sequential)

```
T4, T3 → T15 → T16 → T17 → T18 → T19 → T20 → T21 → T22 → T23
```

(T3 e T4 são da feature 01-base. As telas não esperam a API real: testam contra o Prism.)

---

## Task Breakdown

### T15: Moldura do site

**Status:** pending

**What:** cabeçalho com logo e menu (Categorias, Kits, Conectar ao Claude, Comunidade, Meu kit, Buscar) e rodapé com o link da Diglion.
**Where:** `apps/web/app/layout.tsx`, `apps/web/components/moldura/*`
**Depends on:** T4, T3
**Requirement:** MAR-02
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] O teste no navegador acha o menu e o rodapé, no computador e no celular
- [ ] Um bloco discreto leva para a Squad IA
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): moldura do site com cabeçalho e rodapé`

---

### T16: Página inicial

**Status:** pending

**What:** a pergunta "O que você vai fazer?", a busca, as 9 categorias, os kits e o bloco "Deixe o seu Claude escolher". O espaço da comunidade fica reservado para a T28.
**Where:** `apps/web/app/page.tsx`
**Depends on:** T15
**Requirement:** NAV-01
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] As 9 categorias aparecem com a contagem certa e cada uma leva à sua página
- [ ] Os kits e o bloco "Deixe o seu Claude escolher" aparecem
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): página inicial com busca, categorias e kits`

---

### T17: Página da categoria

**Status:** pending

**What:** a lista da categoria com os filtros de tipo, custo e "Usamos na Diglion".
**Where:** `apps/web/app/categoria/[id]/page.tsx`
**Depends on:** T16
**Requirement:** NAV-03
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] Cada filtro muda a lista e a contagem
- [ ] "Limpar filtros" volta tudo
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): página da categoria com filtros`

---

### T18: Página do item

**Status:** pending

**What:** o que faz, quando usar, comando com Copiar, link, ficha, "combina com" e "está nos kits".
**Where:** `apps/web/app/item/[id]/page.tsx`
**Depends on:** T17
**Requirement:** NAV-04, CAT-01
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] O Copiar copia o comando exato
- [ ] Item sem comando mostra "Abrir repositório"
- [ ] Id inexistente mostra a página "não achei"
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): página do item com copiar comando`

---

### T19: Kits

**Status:** pending

**What:** a lista de kits e a página de cada kit, com os itens em ordem, "Guardar todos" e "Copiar a instalação".
**Where:** `apps/web/app/kits/page.tsx`, `apps/web/app/kit/[id]/page.tsx`
**Depends on:** T18
**Requirement:** NAV-05
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] Os 5 kits abrem
- [ ] A instalação copiada tem os comandos de todos os itens
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): lista de kits e página de cada kit`

---

### T20: Busca na tela

**Status:** pending

**What:** a janela de busca (`cmdk`), com o atalho `/`, as setas do teclado, Enter e o resultado aparecendo enquanto a pessoa digita.
**Where:** `apps/web/components/busca/*`
**Depends on:** T19
**Requirement:** NAV-02
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] Dá para usar só pelo teclado, do `/` até abrir o item
- [ ] O resultado aparece enquanto a pessoa digita
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): janela de busca com atalho de teclado`

---

### T21: Meu kit

**Status:** pending

**What:** guardar e tirar itens no navegador (sem conta), a página Meu kit, "Instalar tudo" e o prompt para o Claude.
**Where:** `apps/web/components/meu-kit/*`, `apps/web/app/meu-kit/page.tsx`
**Depends on:** T20
**Requirement:** KIT-01, KIT-02
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] O que foi guardado continua lá depois de recarregar a página
- [ ] Se o navegador bloquear o armazenamento, funciona sem lembrar e sem dar erro
- [ ] "Instalar tudo" copia os comandos de todas as skills guardadas e o prompt para o Claude é copiado
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): meu kit sem conta, instalar tudo e prompt para o claude`

---

### T22: Conectar ao Claude

**Status:** pending

**What:** a página com o prompt pronto, o comando do conector, o passo a passo do Claude Desktop e do claude.ai e a conversa de exemplo.
**Where:** `apps/web/app/conectar/page.tsx`
**Depends on:** T21
**Requirement:** MCP-01, MCP-02
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] Os dois botões Copiar entregam o texto exato do comando do conector e do prompt pronto (ARCHITECTURE §8)
- [ ] O passo a passo cobre Claude Code, Claude Desktop e claude.ai
- [ ] Os dois temas conferidos no navegador
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): página conectar ao claude`

---

### T23: Link bonito no WhatsApp e no Google

**Status:** pending

**What:** título, descrição e imagem de compartilhamento de cada página, mais o mapa do site para o Google.
**Where:** `apps/web/app/sitemap.ts`, `apps/web/app/opengraph-image.tsx`, `apps/web/app/**/page.tsx`
**Depends on:** T22
**Requirement:** NAV-06
**Tools:** MCP: NONE · Skill: `frontend-design`
**Done when:**
- [ ] A página de um item mostra o nome dele no título
- [ ] A imagem de prévia sai certa
- [ ] O mapa do site lista as páginas
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): metadados de compartilhamento e mapa do site`

---

## Dependency Check

| Tarefa | Depende de | Fluxo | Ok |
|---|---|---|---|
| T15 | T4, T3 | {T4, T3} → T15 | sim |
| T16 | T15 | T15 → T16 | sim |
| T17 | T16 | T16 → T17 | sim |
| T18 | T17 | T17 → T18 | sim |
| T19 | T18 | T18 → T19 | sim |
| T20 | T19 | T19 → T20 | sim |
| T21 | T20 | T20 → T21 | sim |
| T22 | T21 | T21 → T22 | sim |
| T23 | T22 | T22 → T23 | sim |

## Test Co-location Validation

| Tarefa | Cria | Matriz exige | A tarefa diz | Ok |
|---|---|---|---|---|
| T15 a T23 | Telas e componentes da web | e2e | e2e | sim |
