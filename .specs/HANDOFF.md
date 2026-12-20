# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa) · **Repositório:** `DiglionIT/diglion-site-skills`

## Pronto
- T1: monorepo, `@skills/config`, `scripts/harness.mjs`, `docs/engineering/`.
- T2: `apps/api` (Fastify 5) com a borda padrão e `defineUseCase` sem transação.
- T3: `packages/contract` (`openapi.yaml` com as 13 operações e os erros, tipos gerados) e o teste de conformidade `apps/api/test/contrato.int.test.ts`. Portão API verde: 34 unitários e 21 de integração (4 `todo`: as rotas pendentes).

- T4: `apps/web` (Next 16.5, Tailwind v4, shadcn Button): tokens da marca em `app/globals.css`, escuro padrão e claro, Alfabet e Chivo Mono locais, logo e símbolo em `components/brand`, cliente `openapi-fetch` em `lib/http/client.ts`, textos em `lib/copy/`, página `/marca` (só fora de produção). Portão Base verde (`npm run build` e `harness:check`); conferido no navegador nos dois temas.

- T5: regras de camada em `apps/api/.dependency-cruiser.cjs` (`npm run test:arch`) e regra de importação da web em `apps/web/eslint.config.mjs`. Cada regra da API tem um cenário que a quebra em `apps/api/test/arquitetura.int.test.ts`. Portão API verde: 34 unitários e 36 de integração (4 `todo`).

- T6: `npm run verify` (`scripts/verify.mjs`: lint, tipos, unit, integração, arquitetura, e2e, contrato, specs, build, Knip, Impeccable, e gitleaks e Semgrep quando instalados; hoje nenhum dos dois está na máquina) e hooks em `.githooks/` (ligados pelo `prepare`). Sensores com versão exata (`knip`, `impeccable`) e `.npmrc` com `save-exact`. Revisão de segurança (só leitura) feita: spawn sem shell, hooks barram `.env`, chaves e tokens. Fecha a feature 01-base.

- T7: domínio do catálogo em `apps/api/src/modules/catalogo/domain` (Item, Kit, Categoria, ConfigDoSite e o agregado `Catalogo.montar`, que junta todos os problemas num `CatalogoInvalido` dizendo arquivo, campo e motivo; item sem link https fica `emConferencia`; vencido só gera aviso). Exemplos de teste em `apps/api/test/support/catalogo-exemplo.ts`. 85 unitários.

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
