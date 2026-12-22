# CLAUDE.md: Diglion Skills

Guia de **toda** sessão de IA neste repositório. O desenvolvimento é **IA-first**: agentes especificam, implementam, verificam e documentam; humanos decidem nos portões. O processo é **enxuto de propósito**, para gastar poucos tokens. O produto é o site aberto da Diglion que organiza skills, repositórios, conectores (MCP) e sites por tarefa, mais o conector MCP que deixa o Claude consultar o catálogo (ver `README.md` e `.specs/project/PROJECT.md`).

## 1. Antes de qualquer trabalho (poucos tokens)

1. Rode `npm run harness:next`. Ele imprime só a próxima tarefa liberada: o que fazer, onde, como conferir, o portão e os requisitos. Isso basta para começar.
2. Ao retomar um trabalho, leia também `.specs/HANDOFF.md` (menos de 20 linhas).
3. Só abra mais se a tarefa mandar: os requisitos citados no `spec.md` da feature (não o arquivo inteiro), o `design.md`, `ARCHITECTURE.md`, `TESTING.md` ou as constituições em `docs/engineering/`. Nunca leia uma spec inteira "para se situar" e nunca duas features ao mesmo tempo.

## 2. Processo (não negociável)

Este projeto segue a skill **`tlc-spec-driven`**: Specify → Design → Tasks → Execute.

- **Nenhum código sem tarefa.** Nenhuma tarefa sem requisito (exceto as de base, que apontam para os requisitos BAS).
- Uma tarefa entrega **uma peça só** e diz como conferir (`Done when`, `Tests`, `Gate`).
- **Mudança de comportamento muda a spec primeiro.** Se a implementação precisar divergir do desenho, registre a divergência na tarefa e pare para o humano decidir se é de produto.
- Ideia fora do escopo da tarefa vai para `STATE.md` (Deferred Ideas). Nunca implemente "de brinde".
- Antes de codar a T24 (SDK do MCP) e a T27 (Resend), **confira a documentação oficial**; nunca de memória.
- As telas usam as skills `frontend-design` e `impeccable`; as tarefas T6, T24 e T27 usam também `security-audit`.

## 3. Definição de pronto de uma tarefa

Uma tarefa só está pronta quando **todos** os itens forem verdade:

1. Todos os itens de **Done when** atendidos.
2. Testes escritos **na mesma tarefa** (matriz em `.specs/codebase/TESTING.md`) e o **portão** da tarefa verde, com a contagem de testes dita na resposta. Nenhum teste apagado nem pulado.
3. `tasks.md` com `**Status:** done`, e `npm run harness:check` sem erro.
4. **Um commit por tarefa**, com a mensagem do `tasks.md` e o rodapé `Refs: <feature> <Tn>`.
5. Código **limpo**: sem comentário desnecessário, sem menção a tarefa, requisito ou IA no código e nos testes, sem `Co-Authored-By` de modelo nas mensagens de commit.

**Verificação enxuta:** quem implementa roda o portão e relê o próprio diff. Não há agente de revisão por tarefa. A exceção são as tarefas T6, T24 e T27 (segurança, MCP e e-mail), que ganham **uma** revisão de segurança, só leitura.

**Orçamento:** trabalhe em sequência, sem subagentes, salvo para pesquisar documentação. Meta de cerca de 100 mil tokens por tarefa. Se estourar, pare, registre no `HANDOFF.md` e avise.

**Documentação:** só `tasks.md` (status) e, ao fechar a feature, os requisitos dela como `Verified` no `spec.md`. `STATE.md` só para decisão nova (até 6 linhas); `HANDOFF.md` ao encerrar a sessão.

Portões (detalhe em `TESTING.md`):

| Portão | Comando | Quando |
|---|---|---|
| API | `npm run lint && npm run typecheck && npm run test:unit && npm run test:int && npm run test:arch && npm run contract:check` | Tarefas da API e do MCP |
| Web | `npm run lint && npm run typecheck && npm run test:e2e -w @skills/web` | Tarefas de tela |
| Base | `npm run build && npm run harness:check` | Tarefas de base, conteúdo e publicação |

"Parece pronto" não é pronto. Declarar sucesso sem portão verde é a falha nº 1 que este processo existe para impedir.

## 4. Stack e arquitetura (decididas: AD-002, AD-004)

- **Monorepo** npm workspaces: `apps/web` (Next.js 16, só telas), `apps/api` (Fastify 5), `packages/contract` (OpenAPI 3.1, contract-first), `packages/config`. O catálogo fica em `conteudo/` (um `.md` por item).
- **API:** Clean Architecture modular + CQRS. `modules/<m>/{domain,application,infrastructure,http}`, com os módulos `catalogo`, `mcp` e `comunidade`. Um caso de uso é definido com `defineUseCase` (pipeline sem Transaction e sem Idempotency, porque não há banco). Regras de camada em `docs/engineering/constitution-api.md` e conferidas por `npm run test:arch`:
  - `domain` não importa nada de fora;
  - `application` fala com o mundo só por portas;
  - `infrastructure` implementa as portas;
  - `http` só valida e chama o caso de uso;
  - `mcp` só usa a `application` do catálogo; `comunidade` não importa outro módulo.
- **Web:** Server Components por padrão; dados só pelo cliente gerado do contrato (`openapi-fetch`); shadcn + Tailwind v4 com a marca da Diglion. A web nunca importa a API nem lê `conteudo/`. Regras em `docs/engineering/constitution-web.md`.
- **Contrato primeiro:** endpoint novo = editar `packages/contract/openapi.yaml` → `npm run contract:gen` → implementar → teste de conformidade. Os arquivos gerados nunca são editados à mão.
- **Sem banco, sem fila, sem login, sem IA no servidor.** Se algo disso virar necessário, a spec muda primeiro e entra atrás de uma porta nova (a `FonteDoCatalogo` já permite trocar os arquivos por Postgres).

## 5. Convenções

- **Idioma:** textos de UI, specs e docs em pt-BR; textos de UI centralizados em `apps/web/lib/copy/`. Nomes de módulos, casos de uso, rotas e conteúdo seguem o desenho em português (`catalogo`, `buscar-itens`, `/v1/itens`); nomes técnicos de infraestrutura e de bibliotecas ficam no inglês delas (`server.ts`, `app.ts`, `defineUseCase`).
- **Git:** siga `docs/engineering/git-workflow.md` (copiado do Prospector na T1).
  - Conventional Commits com os escopos `repo`, `api`, `web`, `contract`, `catalogo`, `mcp`, `comunidade`, `conteudo`, `arch`, `ci`, `deploy` e `specs`; **um commit por tarefa**.
  - Push direto em `main` é bloqueado. Merge e publicação são decisões humanas.
- **Segredos:** nunca leia nem escreva `.env`; use `.env.example` como referência. A chave do Resend fica no cofre do servidor.
- **Design system:** nenhum hex, raio ou espaçamento arbitrário em componente; tokens só em `apps/web/app/globals.css`. Nenhuma fonte de fora (Inter, Geist, Hanken).
- **Erros:** só o catálogo de `apps/api/src/shared/errors`, em `problem+json` (RFC 9457) com `code` fixo.

## 6. Regras críticas do produto (quebrar = incidente)

1. **Item sem link `https` nunca aparece.** Ele fica marcado "link em conferência" e fora de toda rota.
2. **A API não sobe com arquivo de item errado.** A publicação falha dizendo o que falta, e a versão anterior continua no ar. Item vencido (mais de 90 dias) só gera aviso.
3. **Nenhum dado da pessoa sem aceite.** O site guarda só o e-mail e a data do aceite (no Resend); o MCP não guarda o texto da pessoa; o Meu kit fica no navegador. O Google Analytics só carrega depois do aceite e nunca recebe texto digitado.
4. **Tudo é público e só de leitura**, menos `POST /v1/inscricoes`. O limite de chamadas vale em todas as rotas.
5. **Sem IA no servidor.** `recomendar` é regra por palavras, apelidos e sinais dos kits, no `domain` do catálogo.
6. **O site só aponta para o original.** Nenhuma skill é hospedada ou espelhada, e a instalação é um comando que a pessoa copia.
7. **Item reprovado na conferência não entra** no catálogo da primeira versão.

## 7. Comandos

```bash
npm install
npm run dev                      # web e API em watch
npm run test:unit | test:int | test:arch
npm run test:e2e -w @skills/web  # Playwright contra a API simulada (Prism)
npm run contract:gen | contract:check
npm run typecheck && npm run lint
npm run build
npm run harness:next             # próxima tarefa liberada (só ela)
npm run harness:check            # consistência spec ↔ tarefas
npm run verify                   # esteira local completa (roda no pre-push)
npm run knip && npm run design:check
npm run test:jornadas           # pilha inteira em Docker + jornadas no navegador (fotos em docs/lancamento/)
npm run conteudo:comandos       # confere os comandos npx skills add (rodar numa máquina limpa)
```

Os hooks do git (`.githooks/`) ligam sozinhos no `npm install`: `commit-msg` confere o formato, `pre-commit` barra segredo e roda lint, tipos e `harness:check`, `pre-push` bloqueia `main` e roda o `verify`.

## 8. Como executar as tarefas

- **Branch:** trabalhe em `develop` (criada a partir de `main`). Um commit por tarefa e `git push` de `develop` ao fechar cada uma. Nada de merge em `main`, pull request ou force push.
- **GitHub Actions** (AD-025): cada pull request e cada push em `main` rodam `verify` e `jornadas`; o `npm run verify` e os hooks do git continuam iguais, e não há deploy automático.
- **Contexto sempre atualizado:** ao fechar cada tarefa, `Status` no `tasks.md` e `.specs/HANDOFF.md` reescrito (menos de 20 linhas: pronto, próxima tarefa, bloqueios, decisões novas). Decisão nova entra no `STATE.md`.
- **Pré-requisitos pendentes** (P2 a P5): tarefa que depende de um fica `blocked` no `tasks.md` com o motivo, entra no `HANDOFF.md`, e a execução segue na próxima tarefa liberada. O Resend é sempre simulado nos testes.
- **Nunca:** ler ou escrever `.env`, usar credencial real, publicar o site, fazer deploy ou rodar algo contra produção. Quem publica é o dono.
- **Pare e pergunte** só diante de divergência de produto que a spec não resolve ou de pré-requisito que bloqueie tudo.
- **Ao terminar:** resumo curto com tarefas feitas, bloqueadas, contagem de testes e o que precisa do dono.
