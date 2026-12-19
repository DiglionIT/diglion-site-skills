# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa) · **Repositório:** `DiglionIT/diglion-site-skills`

## Pronto
- T1: monorepo (workspaces `apps/*` e `packages/*`), `@skills/config`, `scripts/harness.mjs` (`harness:next` e `harness:check`) e `docs/engineering/`.

## Próxima tarefa
Rode `npm run harness:next` (aponta a T2). Sem GitHub Actions: a esteira local é a T6.

## Bloqueios
Nenhum até aqui. Pré-requisitos que dependem do dono: P2 (DNS e proxy, T31), P3 (link do grupo, só o botão da T28), P4 (Resend, T27), P5 (Founder Pack, T14), e a marca e os dados do protótipo para T4 e T9 (copiados de fora do repositório).

## Decisões
- O harness ignora códigos P dos pré-requisitos: tarefa que depende deles fica `blocked` no `tasks.md`.
- Requisito `Deferred` não exige tarefa no `harness:check`.
