# 04 Conector: Tasks

**Design:** `.specs/project/ARCHITECTURE.md` §5.2 e §8 (esta feature não tem `design.md` próprio)
**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** Draft, a aprovar. Tarefas T24 a T26 (numeração global). Anda ao mesmo tempo que a feature 03-site depois da T12.

---

## Execution Plan

### Phase 1: Conector (Sequential)

```
T12 → T24 → T25 → T26
```

(T12 é da feature 02-catalogo.)

---

## Task Breakdown

### T24: Endereço do conector

**Status:** pending

**What:** a rota `/mcp` com o SDK oficial em TypeScript pelo transporte HTTP. Não guarda estado e tem um limite de chamadas próprio.
**Where:** `apps/api/src/modules/mcp/http/*`, `apps/api/src/modules/mcp/application/servidor.ts`
**Depends on:** T12
**Before coding:** conferir na documentação oficial a versão atual do SDK e como plugar o transporte no Fastify (Q-12 no STATE.md).
**Requirement:** MCP-04
**Tools:** MCP: NONE · Skill: `security-audit`
**Done when:**
- [ ] Um cliente MCP de teste conecta e lista as ferramentas
- [ ] Passar do limite devolve "tente em instantes"
- [ ] A rota não guarda estado entre chamadas nem pede login
**Tests:** integration · **Gate:** API
**Commit:** `feat(mcp): rota do conector com o sdk oficial`

---

### T25: Ferramentas de consulta

**Status:** pending

**What:** `listar_categorias`, `buscar`, `detalhar`, `listar_kits` e `abrir_kit`, cada uma chamando só o caso de uso do catálogo.
**Where:** `apps/api/src/modules/mcp/application/ferramentas/*`
**Depends on:** T24
**Requirement:** MCP-04
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Cada ferramenta é chamada de verdade no teste
- [ ] Um id que não existe devolve os ids parecidos
- [ ] A busca devolve no máximo 10 itens e, sem resultado, traz o link da comunidade
- [ ] `test:arch` continua passando (o `mcp` só usa a `application` do catálogo)
**Tests:** integration · **Gate:** API
**Commit:** `feat(mcp): ferramentas de consulta do catálogo`

---

### T26: Ferramenta de recomendação

**Status:** pending

**What:** `recomendar`, que devolve a lista, os motivos e as perguntas pendentes. Sem resultado, devolve o link da comunidade (de `ler-site`) para a pessoa sugerir o item.
**Where:** `apps/api/src/modules/mcp/application/ferramentas/recomendar.ts`
**Depends on:** T25
**Requirement:** MCP-05
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Os mesmos 10 casos da T11 passam pelo conector
- [ ] A descrição vaga devolve `perguntas_pendentes`
- [ ] Sem resultado, a resposta traz o link da comunidade
**Tests:** integration · **Gate:** API
**Commit:** `feat(mcp): ferramenta de recomendação`

---

## Dependency Check

| Tarefa | Depende de | Fluxo | Ok |
|---|---|---|---|
| T24 | T12 | T12 → T24 | sim |
| T25 | T24 | T24 → T25 | sim |
| T26 | T25 | T25 → T26 | sim |

## Test Co-location Validation

| Tarefa | Cria | Matriz exige | A tarefa diz | Ok |
|---|---|---|---|---|
| T24 | `http` do MCP | integration | integration | sim |
| T25 | Ferramentas do MCP | integration | integration | sim |
| T26 | Ferramenta do MCP | integration | integration | sim |
