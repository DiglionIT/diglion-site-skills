# Diglion Skills

Site aberto da Diglion que organiza, por tarefa, as melhores skills, repositórios, conectores (MCP) e sites para usar com o Claude. A pessoa diz o que vai fazer ("vou produzir conteúdo", "vou criar um site", "vou auditar a segurança") e leva o que instalar, explicado em linguagem simples, com o link e o comando. Um conector MCP deixa o próprio Claude consultar o catálogo e recomendar.

- **Endereço:** `skills.diglion.com.br` (no ar a partir da feature `06-lancamento`)
- **Catálogo de saída:** 72 itens, 9 categorias por tarefa e 5 kits prontos
- **Aberto:** sem login. A comunidade Shapers (grupo do WhatsApp) e o e-mail das 3 skills da semana são opcionais.
- **Contribua:** sugerir ou corrigir um item do catálogo é editar um arquivo de texto. Veja o [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Os quatro caminhos

1. **"Vou fazer X":** categoria, filtros de tipo e custo, item.
2. **"Já sei o nome":** busca instantânea (atalho `/`).
3. **"Me dá o pacote":** kit pronto, com a instalação de todos os itens.
4. **"Deixa o Claude escolher":** conector MCP (ou um prompt pronto) que consulta o catálogo e recomenda.

## Stack

Mesma stack e mesmo jeito de trabalhar do Diglion Prospector, sem banco de dados:

- **Web:** Next.js 16 (App Router) + shadcn/ui + Tailwind v4, com a marca da Diglion
- **API:** Fastify 5 em camadas `domain / application / infrastructure / http`, módulos `catalogo`, `mcp` e `comunidade`
- **Contrato:** OpenAPI 3.1 (`packages/contract`); a web só fala com a API por ele
- **Linguagem:** TypeScript strict · **Runtime:** Node.js 24 LTS
- **Catálogo:** um arquivo `.md` por item em `conteudo/`, conferido ao subir a API
- **E-mail da semana:** Resend · **Publicação:** Docker na VPS Oracle

## Como as specs se organizam

O controle é por specs, dentro do repositório, em [`.specs/`](./.specs/):

| Onde | O que tem |
|---|---|
| `.specs/project/` | `PROJECT.md` (visão e escopo), `ARCHITECTURE.md`, `TECH-STACK.md`, `DESIGN-SYSTEM.md`, `ROADMAP.md` e `STATE.md` (decisões, pré-requisitos e perguntas abertas) |
| `.specs/codebase/TESTING.md` | Ferramentas de teste, matriz por camada, portões (API, Web e Base) |
| `.specs/features/<NN-slug>/` | Uma pasta por feature, com `spec.md` (requisitos com código e critérios "WHEN ... THEN ... SHALL") e `tasks.md` (as tarefas); `01-base` tem também `design.md` |
| `.specs/HANDOFF.md` | Onde a última sessão parou |

| Feature | Etapa | Tarefas |
|---|---|---|
| `01-base` | Monorepo, API, contrato, marca, arquitetura e esteira local | T1 a T6 |
| `02-catalogo` | Os 72 itens em arquivos, busca, recomendação e rotas | T7 a T14 |
| `03-site` | As telas | T15 a T23 |
| `04-conector` | O conector MCP | T24 a T26 |
| `05-comunidade` | Grupo do WhatsApp (o e-mail semanal ficou para a versão 2) | T28 (T27 e T29 adiadas) |
| `06-lancamento` | Conferência de ponta a ponta, publicação e teste num Claude limpo | T30 a T32 |

Os requisitos têm código (CAT, NAV, KIT, MCP, COM, NEWS, MAR, e BAS e LAN para base e lançamento), e toda tarefa aponta para os requisitos que entrega. A numeração das tarefas é global (T1 a T32). A IA lê `CLAUDE.md` antes de começar e trabalha uma tarefa por vez, com um commit por tarefa.

**Situação:** 26 das 32 tarefas prontas (o e-mail da semana, T27 e T29, ficou para a versão 2). Retomada: `.specs/HANDOFF.md`.

## Comandos (passam a existir na T1)

```bash
npm install
npm run dev                      # web e API em watch
npm run test:unit | test:int | test:arch
npm run test:e2e -w @skills/web  # Playwright contra a API simulada (Prism)
npm run contract:gen | contract:check
npm run typecheck && npm run lint
npm run build
npm run harness:next             # próxima tarefa executável
npm run harness:check            # todo requisito tem tarefa e toda tarefa tem requisito
```

Requer Node.js 24 (`.nvmrc`). Segredos ficam em `.env` (nunca versionado); `.env.example` documenta as variáveis.

## Conectar o catálogo ao Claude (depois do lançamento)

```bash
claude mcp add --transport http diglion-skills https://skills.diglion.com.br/mcp
```

Sem instalar nada, o catálogo também pode ser lido pelo link: `https://skills.diglion.com.br/llms.txt` (lista completa em `/catalogo.json`).

## Contribuir

Qualquer pessoa pode sugerir um item novo, corrigir uma descrição ou melhorar o código. O passo a passo, as regras do catálogo e o jeito de abrir um pull request estão em [`CONTRIBUTING.md`](./CONTRIBUTING.md). Participar significa seguir o [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md). Vulnerabilidades vão pelo caminho privado do [`SECURITY.md`](./SECURITY.md).

## Licenças

| O quê | Licença |
|---|---|
| Código | [MIT](./LICENSE) |
| Catálogo (`conteudo/`) | [CC BY 4.0](./LICENSE-CONTEUDO.md) |
| Fonte Chivo Mono | OFL 1.1, com o texto em `apps/web/app/fonts/` |
| Fonte Alfabet | De Mateusz Machalski, direitos reservados, usada com licença pela Diglion. **Não coberta pela MIT:** veja [`MARCA.md`](./MARCA.md) |
| Nome, logo, símbolo e fotos da Diglion | Todos os direitos reservados: veja [`MARCA.md`](./MARCA.md) |
