# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa) · **Repositório:** `DiglionIT/diglion-site-skills`

## Pronto
- T1: monorepo, `@skills/config`, `scripts/harness.mjs`, `docs/engineering/`.
- T2: `apps/api` (Fastify 5) com a borda padrão e `defineUseCase` sem transação.
- T3: `packages/contract` (`openapi.yaml` com as 13 operações e os erros, tipos gerados) e o teste de conformidade `apps/api/test/contrato.int.test.ts`. Portão API verde: 34 unitários e 21 de integração (4 `todo`: as rotas pendentes).

## Próxima tarefa
Rode `npm run harness:next`. Sem GitHub Actions: a esteira local é a T6.

## Bloqueios
Nenhum até aqui. Do dono: P2 (DNS e proxy, T31), P3 (link do grupo, só o botão da T28), P4 (Resend, T27), P5 (Founder Pack, T14). Marca e dados do protótipo ficam fora do repositório e são copiados na T4 e na T9.

## Decisões
- O harness ignora códigos P dos pré-requisitos: tarefa que depende deles fica `blocked` no `tasks.md`.
- Requisito `Deferred` não exige tarefa no `harness:check`.
- JSON da API em `snake_case` (como os campos dos arquivos e as entradas do MCP); paginação por `pagina` e `por_pagina`.
- Ao implementar uma rota, tirá-la de `PENDENTES` e pôr em `IMPLEMENTADAS` no teste de conformidade, com cenários que validem as respostas.
- Variáveis novas entram no `shared/config.ts` e no `.env.example` junto da tarefa que as usa.
