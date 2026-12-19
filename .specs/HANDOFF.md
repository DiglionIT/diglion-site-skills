# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa) · **Repositório:** `DiglionIT/diglion-site-skills`

## Pronto
- T1: monorepo, `@skills/config`, `scripts/harness.mjs`, `docs/engineering/`.
- T2: `apps/api` (Fastify 5): `/health`, `problem+json`, `request-id`, pino com redaction, helmet, limite de chamadas global, config com zod, `defineUseCase` sem transação. Portão API verde: 34 unitários e 10 de integração.

## Próxima tarefa
Rode `npm run harness:next`. Sem GitHub Actions: a esteira local é a T6.

## Bloqueios
Nenhum até aqui. Do dono: P2 (DNS e proxy, T31), P3 (link do grupo, só o botão da T28), P4 (Resend, T27), P5 (Founder Pack, T14). Marca e dados do protótipo ficam fora do repositório e são copiados na T4 e na T9.

## Decisões
- O harness ignora códigos P dos pré-requisitos: tarefa que depende deles fica `blocked` no `tasks.md`.
- Requisito `Deferred` não exige tarefa no `harness:check`.
- Variáveis novas entram no `shared/config.ts` e no `.env.example` junto da tarefa que as usa (hoje: NODE_ENV, PORT, LOG_LEVEL, TRUST_PROXY, RATE_LIMIT_MAX).
