# Handoff

**Atualizado:** 2026-12-19 · **Repositório:** `DiglionIT/diglion-site-skills` (ainda sem commits)

## Onde paramos

As specs estão escritas: `.specs/project/` (PROJECT, ARCHITECTURE, TECH-STACK, DESIGN-SYSTEM, ROADMAP, STATE), `.specs/codebase/TESTING.md` e as 6 features (`01-base` a `06-lancamento`) com `spec.md` e `tasks.md`, totalizando 32 tarefas (T1 a T32), todas `pending`. Não há código, `package.json` nem scripts: isso é a T1.

Na raiz: `README.md`, `CLAUDE.md`, `.gitignore`, `.nvmrc` (24) e `.editorconfig`.

## Próximo passo

1. Aprovar o desenho v2 (stack do Prospector, Fastify, sem banco) e as specs.
2. Executar a **T1** (`01-base`): monorepo, `packages/config`, `scripts/harness/` adaptado (requisito e dependência entre features), `DECISIONS.md`, `PROGRESS.md` e `docs/engineering/`. Ao terminar, `npm run harness:next` deve apontar a T2.

## Pré-requisitos da Diglion

| # | O quê | Bloqueia | Situação |
|---|---|---|---|
| P1 | Repositório no GitHub | T1 | Resolvido |
| P2 | DNS `skills.diglion.com.br` e qual proxy a VPS usa | T31 | Pendente |
| P3 | Link do grupo da Comunidade Diglion | Só o botão (T28); sem link ele some | Pendente |
| P4 | Audience no Resend e chave no cofre do servidor | T27 | Pendente |
| P5 | Repositório oficial do Founder Pack (ou tirar o item) | T14 | Pendente |
| Extra | Fontes, logo e símbolo da marca e os dados do protótipo (`dados.js`) dentro do repositório ou indicados | T4 e T9 | Pendente |

Detalhes e perguntas abertas em `.specs/project/STATE.md`.

## Pontos de atenção

- O harness do Prospector valida requisito e dependência dentro de cada feature; aqui as tarefas citam requisitos e dependências de outras features. A T1 precisa adaptar `traceability.mjs` e `next-task.mjs` (AD-010) antes de o `harness:check` poder passar.
- Conferir na documentação oficial, antes de codar: SDK do MCP no Fastify (T24) e listas de contatos do Resend (T27).
