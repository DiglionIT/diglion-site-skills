# 01 Base: Tasks

**Design:** `.specs/features/01-base/design.md`
**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** Draft, a aprovar. Tarefas T1 a T6. A numeração é global (T1 a T32); dependências de outra feature aparecem com o número da tarefa.

---

## Execution Plan

### Phase 1: Raiz, API, contrato e web

```
T1 ──┬→ T2 ──┬→ T3 ───────────┐
     │       └→ T5 ──→ T6 ←───┘
     └→ T4 ───→ T5
```

Detalhe: T2 e T4 saem da T1 e podem andar em paralelo; T3 depende só da T2; T5 depende da T2 e da T4; T6 depende da T3 e da T5.

---

## Task Breakdown

### T1: Monorepo e controle por specs

**Status:** pending

**What:** criar o projeto:
- `package.json` da raiz com workspaces (`apps/web`, `apps/api`, `packages/contract`, `packages/config`) e os scripts agregados (`typecheck`, `lint`, `test:unit`, `test:int`, `test:e2e`, `test:arch`, `contract:gen`, `contract:check`, `build`, delegando com `--workspaces --if-present`), mais `harness:check` e `harness:next`;
- `packages/config` (`@skills/config`): tsconfig base strict com `noUncheckedIndexedAccess`, eslint flat config e prettier;
- `scripts/harness.mjs`, um arquivo só e sem dependências, com dois comandos (AD-012): `next` imprime só a próxima tarefa liberada (status `pending`, dependências `done`, em qualquer feature) com seus campos e códigos de requisito; `check` confere que todo requisito de primeira versão tem tarefa, que toda tarefa aponta para requisito existente (de qualquer feature) e que as dependências existem e não fazem ciclo;
- `docs/engineering/` com três arquivos curtos: constituição da API, constituição da web e fluxo de git. Sem `PROGRESS.md`, sem `DECISIONS.md` e sem painel gerado.

`.specs/`, `CLAUDE.md`, `README.md`, `.editorconfig`, `.nvmrc` e `.gitignore` já existem desde a escrita das specs; a T1 só confere que continuam coerentes com o que foi montado.
**Where:** `/package.json`, `/packages/config/*`, `/scripts/harness.mjs`, `/docs/engineering/*`
**Depends on:** None (P1 resolvido)
**Reuses:** do Prospector: `package.json` da raiz, `packages/config`, `docs/engineering/` (constituições e fluxo de git, resumidos); a lógica de leitura de `tasks.md` de `scripts/harness/lib.mjs`
**Requirement:** BAS-01, BAS-06
**Tools:** MCP: NONE · Skill: `tlc-spec-driven`
**Done when:**
- [ ] `npm install` roda limpo na raiz
- [ ] Os scripts agregados existem e `npm run lint` não falha por falta de workspace
- [ ] `npm run harness:check` passa nas 6 features (sem erro de requisito ou dependência entre features)
- [ ] `npm run harness:next` aponta a T2 e imprime menos de 60 linhas
- [ ] `git check-ignore .env` confirma que o `.env` é ignorado
**Tests:** none · **Gate:** Base
**Commit:** `chore(repo): monorepo, config compartilhada e harness de specs`

---

### T2: API de pé

**Status:** pending

**What:** Fastify 5 com:
- `server.ts`, `app.ts` (montagem) e `/health`;
- erros em `problem+json`, `request-id` e log pino com redaction;
- configuração validada por zod, helmet e limite de chamadas global;
- `shared/errors` e `defineUseCase` com o pipeline sem Transaction e sem Idempotency, que não fazem sentido sem banco;
- `.env.example` com as variáveis da configuração.
**Where:** `apps/api/src/*`, `apps/api/package.json`, `/.env.example`
**Depends on:** T1
**Reuses:** `apps/api/src/http/*` e `shared/` do Prospector
**Requirement:** BAS-02
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] `/health` responde 200
- [ ] Um erro de teste sai em `problem+json` sem a pilha de chamadas
- [ ] Passar do limite devolve `429`
- [ ] Config com variável faltando falha ao subir, listando os nomes e nunca os valores
**Tests:** unit + integration · **Gate:** API
**Commit:** `feat(api): servidor fastify com erros, log e limite de chamadas`

---

### T3: Contrato

**Status:** pending

**What:**
- `openapi.yaml` com todas as rotas e erros do desenho;
- `contract:gen` gerando os tipos;
- um teste de conformidade que compara as rotas registradas com as do contrato.
**Where:** `packages/contract/*`, `apps/api/test/contrato.int.test.ts`
**Depends on:** T2
**Reuses:** `packages/contract` e o teste de conformidade do Prospector
**Requirement:** BAS-03
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] `contract:check` passa
- [ ] O teste de conformidade lista as rotas que ainda faltam e fica marcado "pendente" até a T12 e a T13
- [ ] Todo erro de rota previsto no desenho está declarado no contrato
**Tests:** integration · **Gate:** API
**Commit:** `feat(contract): openapi v1 e teste de conformidade`

---

### T4: Web de pé com a marca

**Status:** pending

**What:**
- Next.js 16 com shadcn e Tailwind v4;
- os tokens da marca, temas claro e escuro (escuro como padrão);
- Alfabet e Chivo Mono servidas do próprio site, logo e símbolo;
- o cliente `openapi-fetch` e `lib/copy/`.
**Where:** `apps/web/*`
**Depends on:** T1
**Reuses:** a estrutura de `apps/web` do Prospector; os estilos e os arquivos de marca do protótipo aprovado (ver o item extra do STATE.md)
**Requirement:** MAR-01, NAV-08
**Tools:** MCP: NONE · Skill: `frontend-design`, `impeccable`
**Done when:**
- [ ] Uma página de teste mostra as cores, as fontes e o logo nos dois temas
- [ ] Nenhuma fonte de fora (Inter, Geist ou Hanken) no CSS final
- [ ] O tema escuro é o padrão
- [ ] `npm run build -w @skills/web` passa
**Tests:** none · **Gate:** Base
**Commit:** `feat(web): base next com a marca da diglion e temas claro e escuro`

---

### T5: Testes de arquitetura

**Status:** pending

**What:** o `dependency-cruiser` da API checa três coisas:
- as camadas de cada módulo;
- `mcp` só usando a `application` do catálogo;
- `comunidade` sem importar nenhum outro módulo.

Na web, uma regra do eslint impede importar a API ou ler `conteudo/`.
**Where:** `apps/api/.dependency-cruiser.cjs`, `apps/web/eslint.config.mjs`
**Depends on:** T2, T4
**Reuses:** o `.dependency-cruiser.cjs` do Prospector, sem a lista de exceções da POC
**Requirement:** BAS-04
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] `test:arch` passa
- [ ] `test:arch` falha quando se cria de propósito uma importação proibida em cada regra, e volta a passar ao removê-la
- [ ] O lint da web falha ao importar a API ou ler `conteudo/`
**Tests:** architecture · **Gate:** API
**Commit:** `chore(arch): regras de camada da api e da web`

---

### T6: Esteira local de qualidade

**Status:** pending

**What:** esteira **local**, sem GitHub Actions por ora (AD-013): o script `npm run verify` roda lint, tipos, testes unitários, de integração, de arquitetura e ponta a ponta, `contract:check`, `harness:check`, build, Knip e o detector do Impeccable nas telas, e também gitleaks e Semgrep quando estiverem instalados (senão avisa e segue); hooks do git (`pre-commit` com lint, tipos e `harness:check`; `pre-push` com o `verify` completo) como os do Prospector. Versões das ferramentas travadas. Sem `.github/workflows` e sem Dependabot por enquanto.
**Where:** `/package.json` (script `verify`), `.githooks/*`
**Depends on:** T3, T5
**Reuses:** `.githooks/` do Prospector
**Requirement:** BAS-05, MAR-03
**Tools:** MCP: NONE · Skill: `impeccable`, `security-audit`
**Done when:**
- [ ] `npm run verify` mostra todos os passos verdes, com as versões das ferramentas travadas
- [ ] O detector do Impeccable roda nas telas e falha quando acha "cara de IA"
- [ ] gitleaks e Semgrep sem achados, quando instalados
**Tests:** none · **Gate:** Base (o `verify` verde)
**Commit:** `chore(ci): esteira local de qualidade e sensores`

---

## Dependency Check

| Tarefa | Depende de | Fluxo | Ok |
|---|---|---|---|
| T1 | None (P1) | início | sim |
| T2 | T1 | T1 → T2 | sim |
| T3 | T2 | T2 → T3 | sim |
| T4 | T1 | T1 → T4 | sim |
| T5 | T2, T4 | {T2, T4} → T5 | sim |
| T6 | T3, T5 | {T3, T5} → T6 | sim |

T2 e T4 não dependem entre si.

## Test Co-location Validation

| Tarefa | Cria | Matriz exige | A tarefa diz | Ok |
|---|---|---|---|---|
| T1 | Configuração, scripts, specs | none | none | sim |
| T2 | Borda HTTP (`shared`, `http`) | unit (`shared`) + integration (`http`) | unit + integration | sim |
| T3 | Contrato e conformidade | integration | integration | sim |
| T4 | Estilo e base da web | none | none | sim |
| T5 | Regra de arquitetura | architecture (o próprio `test:arch`) | architecture | sim |
| T6 | Esteira | none | none | sim |
