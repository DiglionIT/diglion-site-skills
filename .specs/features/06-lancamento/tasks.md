# 06 Lançamento: Tasks

**Design:** `.specs/project/ARCHITECTURE.md` §6, §11 e §12 (esta feature não tem `design.md` próprio)
**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** Draft, a aprovar. Tarefas T30 a T32 (numeração global). T30 fecha a Etapa 6; T31 e T32 são a Etapa 7. Pré-requisito da Diglion: P2 (DNS e proxy), na T31.

---

## Execution Plan

### Phase 1: Conferência e publicação (Sequential)

```
T23, T26, T28, T9 → T30 ─┐
                  T14 ───┴→ T31 → T32
```

(T9 e T14 são da feature 02-catalogo; T23 da 03-site; T26 da 04-conector; T28 da 05-comunidade. T31 também espera o pré-requisito P2. O formulário de e-mail, T29, saiu do lançamento: AD-022.)

---

## Task Breakdown

### T30: Os caminhos de ponta a ponta com a pilha inteira

**Status:** done

**What:** um teste no navegador, com web e API de verdade em Docker (sem simulação), para:
- cada caminho do usuário: categoria, busca, kit e "Claude escolhe";
- o caminho da comunidade.

Cada um roda no computador (1440) e no celular (375), nos temas claro e escuro.
**Where:** `apps/web/e2e/jornadas.spec.ts`, `docker-compose.yml`
**Depends on:** T23, T26, T28, T9
**Requirement:** NAV-07, LAN-02
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Os 5 caminhos passam nas 4 combinações
- [ ] As fotos de tela ficam salvas em `docs/lancamento/` para a Diglion ver
- [ ] Nenhuma simulação (Prism) nesta execução
**Tests:** e2e · **Gate:** Web + Base
**Commit:** `test(web): jornadas de ponta a ponta com a pilha inteira`

---

### T31: Publicar na VPS Oracle

**Status:** pending
**Preparado:** imagens (`docker/*`), `docker-compose.yml`, `deploy/publicar.sh` (confere o conteúdo antes de trocar a versão), exemplos de proxy e o roteiro em `deploy/LEIAME.md`. Falta só o que é do dono: T14, P2 (DNS e proxy) e publicar.

**What:** uma imagem Docker para a web e outra para a API, publicadas na VPS ao lado do site da Diglion. O proxy manda `/mcp`, `/llms.txt`, `/catalogo.json` e `/v1` para a API e o resto para a web, com HTTPS em `skills.diglion.com.br`.
**Where:** `docker/*`, `docker-compose.yml`, `deploy/*`
**Depends on:** T30, T14, P2
**Reuses:** os Dockerfiles do Prospector e o jeito de publicar do site da Diglion
**Requirement:** LAN-01
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] O endereço abre com HTTPS
- [ ] `/llms.txt`, `/catalogo.json`, `/mcp` e `/health` respondem de fora
- [ ] Um arquivo de item inválido faz a publicação falhar e a versão anterior continua no ar
- [ ] A chave do Resend está só no cofre do servidor
**Tests:** none · **Gate:** Base + conferência no endereço real
**Commit:** `feat(deploy): imagens docker e publicação na vps`

---

### T32: Teste de verdade num Claude limpo

**Status:** pending

**What:** ligar o conector num Claude Code novo e no claude.ai, pedir "vou fazer um site para uma clínica e postar reels" e registrar a conversa inteira.
**Where:** `.specs/features/06-lancamento/*`
**Depends on:** T31
**Requirement:** MCP-04, MCP-05, LAN-03
**Tools:** MCP: o próprio conector `diglion-skills` · Skill: NONE
**Done when:**
- [ ] O Claude faz as perguntas
- [ ] O Claude recomenda itens do catálogo com o motivo
- [ ] Os comandos recomendados funcionam
- [ ] O dono do produto assiste e aprova o lançamento
**Tests:** none (aceite manual) · **Gate:** aprovação do dono do produto
**Commit:** `docs(specs): registro do teste do conector num claude limpo`

---

## Dependency Check

| Tarefa | Depende de | Fluxo | Ok |
|---|---|---|---|
| T30 | T23, T26, T28, T9 | junta os quatro | sim |
| T31 | T30, T14, P2 | depois de T30 e T14 (P2 é pré-requisito da Diglion) | sim |
| T32 | T31 | último | sim |

## Test Co-location Validation

| Tarefa | Cria | Matriz exige | A tarefa diz | Ok |
|---|---|---|---|---|
| T30 | Jornadas e2e | e2e | e2e | sim |
| T31 | Imagens e publicação | none (smoke no endereço real) | none | sim |
| T32 | Aceite manual | none | none (aceite do dono do produto) | sim |
