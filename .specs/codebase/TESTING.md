# Testing: Diglion Skills

**Status:** Convenção definida antes do código. Os comandos passam a existir na feature 01 (tarefas T1, T2, T3, T5 e T6) e são verificados pelo `npm run verify`. Segue as regras do Diglion Prospector, **sem a parte de banco** (não há banco, então não há Testcontainers).

## Ferramentas

| Lado | Unidade | Integração | E2E | Arquitetura |
|---|---|---|---|---|
| api | Vitest (portas falsas) | Vitest + `fastify.inject`; cliente MCP de teste; Resend simulado | Pilha inteira em Docker (T30) | dependency-cruiser |
| web | (sem unitário; a tela é testada ponta a ponta) | n/a | Playwright contra a API simulada (Prism servindo `packages/contract/openapi.yaml`) | regra de eslint (a web não importa a API nem lê `conteudo/`) |
| contract | n/a | Conformidade: rotas registradas ↔ `openapi.yaml` e respostas validadas contra ele | n/a | n/a |

## Test Coverage Matrix

| Code Layer | Required Test Type | Location Pattern | Run Command |
|---|---|---|---|
| api `modules/*/domain` (regras puras: conferência, busca, recomendação) | unit | `apps/api/src/modules/**/domain/**/*.test.ts` | `npm run test:unit -w @skills/api` |
| api `modules/*/application` (casos de uso, com portas falsas) | unit | `apps/api/src/modules/**/application/**/*.test.ts` | `npm run test:unit -w @skills/api` |
| api `shared/` (erros, config, `defineUseCase`) | unit | `apps/api/src/shared/**/*.test.ts` | `npm run test:unit -w @skills/api` |
| api `modules/*/infrastructure` (fonte em arquivos, `ListaResend`) | integration | `apps/api/test/**/*.int.test.ts` | `npm run test:int -w @skills/api` |
| api `modules/*/http` (rotas) | integration | `apps/api/test/**/*.int.test.ts` | `npm run test:int -w @skills/api` |
| api conector MCP (`/mcp` e as ferramentas) | integration | `apps/api/test/**/*.int.test.ts` | `npm run test:int -w @skills/api` |
| contract (OpenAPI) | integration | `apps/api/test/contrato.int.test.ts` | `npm run test:int -w @skills/api` e `npm run contract:check` |
| api regra de camadas e de módulos | architecture | `apps/api/.dependency-cruiser.cjs` | `npm run test:arch -w @skills/api` |
| web `app/**` e `components/**` (telas e fluxos) | e2e | `apps/web/e2e/**/*.spec.ts` | `npm run test:e2e -w @skills/web` |
| web regra de importação | architecture | `apps/web/eslint.config.mjs` | `npm run lint -w @skills/web` |
| jornadas com a pilha inteira | e2e | `apps/web/e2e/jornadas.spec.ts` | `npm run test:e2e -w @skills/web` (com `docker-compose.yml` no ar) |
| Configuração, estilo, esteira, specs, conteúdo e publicação | none | n/a | o portão da tarefa (ver abaixo) |

## Parallelism Assessment

| Test Type | Parallel-Safe? | Isolation Model | Evidence |
|---|---|---|---|
| unit | Yes | Sem I/O; dependências por portas falsas em memória | convenção: nenhum import de `infrastructure` em `*.test.ts` de domain e application (dependency-cruiser) |
| integration | Yes | Sem banco; cada arquivo monta a própria aplicação (`fastify.inject`) sobre uma pasta de conteúdo de exemplo e um Resend simulado | `apps/api/test/**` |
| e2e | **No** | Os testes dividem o mesmo servidor (web + Prism) | `apps/web/playwright.config.ts` |
| architecture | Yes | Análise estática | n/a |

As tarefas de tela, portanto, vão **uma de cada vez**.

## Gate Check Commands

| Gate | Quando usar | Comando |
|---|---|---|
| API | Tarefas da API e do MCP | `npm run lint && npm run typecheck && npm run test:unit && npm run test:int && npm run test:arch && npm run contract:check` |
| Web | Tarefas de tela | `npm run lint && npm run typecheck && npm run test:e2e -w @skills/web` |
| Base | Tarefas de base, conteúdo e publicação | `npm run build && npm run harness:check` |

Nas tarefas T30 (Web + Base), T31 (Base + conferência no endereço real) e T14 (relatório sem falhas) o portão tem uma parte própria descrita na tarefa. Na T32 o "portão" é a aprovação manual do dono do produto. Os scripts na raiz (`npm run test:unit` etc.) delegam a todos os workspaces via `npm run <script> --workspaces --if-present`.

Em cada pull request e push em `main`, o GitHub Actions roda `npm run verify` (job `verify`) e `npm run test:jornadas` (job `jornadas`). Isso não substitui o portão da tarefa.

## Regras

- **O teste vai junto com o código, na mesma tarefa.** Nunca existe "tarefa de testes depois".
- Toda rota de erro do contrato tem um teste que a produz.
- Partes que exigem teste mesmo se a matriz permitir menos: a conferência dos itens (campo faltando, categoria inexistente, "combina com" quebrado, link sem `https`, item vencido), a busca com e sem acento, a recomendação (10 descrições de projeto com o resultado esperado) e o limite de chamadas.
- A `recomendar` do conector (T26) passa pelos **mesmos 10 casos** do domínio (T11).
- O Resend é sempre simulado nos testes; nenhuma chamada real a serviço externo no `verify`.
- **Proibido apagar ou pular teste para o portão passar.** A contagem de testes é registrada em cada tarefa.

## Definição de pronto de uma tarefa

- O portão da tarefa passa;
- a tarefa fica `done` no `tasks.md` (os requisitos viram `Verified` no `spec.md` só ao fechar a feature);
- `npm run harness:check` sem erro;
- um commit por tarefa, sem comentário desnecessário e sem menção a tarefa ou IA no código;
- nenhum teste apagado para "passar";
- endpoint novo entra primeiro no contrato.
