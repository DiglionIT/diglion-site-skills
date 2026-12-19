# 01 Base: Design

**Spec:** `.specs/features/01-base/spec.md`
**Stack:** `.specs/project/TECH-STACK.md` · **Arquitetura:** `.specs/project/ARCHITECTURE.md` · **UI:** `.specs/project/DESIGN-SYSTEM.md` · **Testes:** `.specs/codebase/TESTING.md`
**Status:** Draft v2, a aprovar junto com o desenho do projeto

---

## Architecture Overview

A base entrega o **esqueleto andando**: monorepo, contrato, API com a borda padrão e o pipeline de casos de uso, web com a marca, regras de camada e esteira. Toda feature seguinte só acrescenta módulos e telas dentro desse molde. Não há banco, worker nem login.

```mermaid
graph TD
  subgraph web [apps/web · Next.js 16]
    PAGE[app/* · Server Components] --> HTTP[lib/http/client.ts<br/>openapi-fetch]
    PAGE --> COPY[lib/copy/*]
    TOK[app/globals.css<br/>tokens da marca]
  end
  subgraph contract [packages/contract]
    OAS[openapi.yaml] --> GEN[tipos gerados]
  end
  GEN -.tipos.-> HTTP
  GEN -.tipos.-> ROUTES
  subgraph api [apps/api · Fastify 5]
    APP[app.ts · montagem] --> ROUTES[modules/*/http · rotas finas]
    ROUTES --> UC[modules/*/application<br/>defineUseCase]
    UC --> DOM[modules/*/domain]
    UC --> PORTS[(portas)]
    INFRA[modules/*/infrastructure] -.implementa.-> PORTS
    SH[shared/errors · config · use-case] --> ROUTES
  end
  HTTP -->|/v1| ROUTES
```

---

## Code Reuse Analysis

| Fonte | Como usar |
|---|---|
| Prospector: `package.json` da raiz, `packages/config` | Cópia, trocando `@prospector` por `@skills` |
| Prospector: `scripts/harness/` e `docs/engineering/` | Só a ideia: um `scripts/harness.mjs` enxuto, global entre features (AD-010, AD-012); as constituições e o fluxo de git entram resumidos |
| Prospector: `apps/api/src/http/*` e `shared/` | Borda HTTP, erros `problem+json`, `request-id`, pino com redaction e `defineUseCase`, sem Transaction, Idempotency e o que dependa de banco |
| Prospector: `packages/contract` e teste de conformidade | Mesmo fluxo de `contract:gen` e `contract:check` |
| Prospector: `.dependency-cruiser.cjs` | Sem a lista de exceções da POC |
| Prospector: `.githooks/` | Hooks do git; `.github/` fica de fora por ora (AD-013) |
| Prospector: estrutura de `apps/web` | Árvore, trocando o design da intranet pela marca do site da Diglion |
| Protótipo aprovado: estilos de `index.html` e arquivos de marca | Tokens, fontes, logo e símbolo |

---

## Components

### C1: Monorepo raiz
- **Purpose:** Workspaces, scripts agregados e configuração compartilhada.
- **Location:** `/package.json`, `/packages/config/{tsconfig.base.json,eslint.config.mjs,prettier.config.mjs}`, `/scripts/harness.mjs`, `/docs/engineering/*`
- **Interfaces:** scripts `build`, `typecheck`, `lint`, `test:unit`, `test:int`, `test:e2e`, `test:arch`, `contract:gen`, `contract:check`, `harness:check`, `harness:next`.

### C2: API, kernel (`apps/api/src`)
- **Purpose:** O que todo módulo usa.
- **Location:** `server.ts` (entrada), `app.ts` (montagem), `shared/config.ts`, `shared/errors/*`, `shared/use-case/*`, `modules/<m>/{domain,application,infrastructure,http}`.
- **Interfaces:**
  - `GET /health` responde 200.
  - `loadConfig(env)` com zod; o erro lista nomes, nunca valores.
  - `AppError` e subclasses mapeadas para `problem+json` com `code` fixo e `request-id`; erro desconhecido vira 500 sem pilha.
  - `defineUseCase`: Logging → Validation → Authorization, contra portas.
  - Plugins: helmet e limite de chamadas global.

### C3: Contrato
- **Purpose:** Fonte da verdade web ↔ API.
- **Location:** `packages/contract/openapi.yaml`, tipos gerados, `apps/api/test/contrato.int.test.ts`.
- **Interfaces:** todas as rotas do ARCHITECTURE §5.4 e os erros (`ProblemDetails`); `contract:gen` e `contract:check`; teste de conformidade com lista de rotas "pendentes" até a T12 e a T13.

### C4: Web base
- **Purpose:** Next.js 16 com a marca.
- **Location:** `apps/web/app/{layout.tsx,globals.css}`, `apps/web/lib/{http,copy}`, fontes em `apps/web/public/fonts` ou `next/font/local`, logo e símbolo.
- **Interfaces:** `globals.css` com os tokens do DESIGN-SYSTEM §2 mapeados para as variáveis do shadcn; temas por atributo, escuro como padrão; página de teste com cores, fontes e logo.

### C5: Regras de arquitetura
- **Purpose:** Furar uma camada ou um módulo quebra a esteira.
- **Location:** `apps/api/.dependency-cruiser.cjs`, `apps/web/eslint.config.mjs`.
- **Regras:** as de BAS-04 na spec.

### C6: Esteira
- **Purpose:** Os passos do Prospector, sem banco, rodando localmente (`npm run verify` e hooks do git); GitHub Actions fica para depois (AD-013).
- **Location:** `/package.json` (script `verify`), `.githooks/`.

---

## Pontos a conferir na execução

- Como o pipeline `defineUseCase` do Prospector fica sem Transaction e sem Idempotency, e se o passo de Audit também sai (T2).
- Como a web serve as fontes (arquivo local ou `next/font/local`) e a licença de uso web (Q-10).
- Quais itens herdados da web do Prospector (ícones, alternância de tema) entram, e quais ficam de fora (T4).
