# 01 Base: Specification

**Escopo:** Large · **Etapa:** 1 (Base) · **Tarefas:** T1 a T6
**Fonte:** [ARCHITECTURE.md](../../project/ARCHITECTURE.md) (§1, §3, §5, §6, §11), [TECH-STACK.md](../../project/TECH-STACK.md), [DESIGN-SYSTEM.md](../../project/DESIGN-SYSTEM.md) · **Decisões:** AD-002, AD-004, AD-009, AD-010

## Problem Statement

Todas as outras features dependem de uma base executável: monorepo com a stack do Prospector, API Fastify no ar com a borda padrão, contrato OpenAPI que as duas pontas obedecem, web com a marca da Diglion, regras de camada que quebram a esteira quando furadas e o harness de specs que diz qual é a próxima tarefa. Sem isso, nenhum requisito do produto pode ser verificado.

## Goals

- [ ] `npm install` e `npm run harness:check` rodam limpos num clone novo, e `npm run harness:next` aponta a próxima tarefa
- [ ] Uma API que responde `/health`, devolve erro em `problem+json` e limita chamadas, sem banco
- [ ] Contrato e código nunca divergem (conformidade na esteira)
- [ ] A marca da Diglion nos dois temas, com fontes próprias e sem "cara de IA"

## Out of Scope

| Feature | Reason |
|---|---|
| Banco de dados, Kysely, pg-boss, worker | Decisão AD-004: o catálogo é pequeno, só de leitura e vem de arquivos |
| Login e sessão | Decisão AD-003: o site é aberto |
| Transaction e Idempotency no pipeline de casos de uso | Só fazem sentido com banco |
| Regras de negócio do catálogo, MCP e comunidade | Features 02, 04 e 05 |
| Docker e publicação | Feature 06 |

---

## User Stories

### P1: Monorepo e controle por specs MVP (BAS-01, BAS-06)

**User Story:** Como desenvolvedor, quero um monorepo com scripts padronizados e o harness de specs para trabalhar tarefa por tarefa sem passos manuais.

**Acceptance Criteria:**

1. WHEN o repositório é clonado e `npm install` roda THEN o sistema SHALL instalar os workspaces `apps/web`, `apps/api`, `packages/contract` (`@skills/contract`) e `packages/config` (`@skills/config`) sem erro.
2. WHEN os scripts da raiz são executados THEN `typecheck`, `lint`, `test:unit`, `test:int`, `test:e2e`, `test:arch`, `contract:gen`, `contract:check` e `build` SHALL existir e delegar aos workspaces com `--workspaces --if-present`, e `npm run lint` SHALL NOT falhar por falta de workspace.
3. WHEN `npm run harness:check` roda THEN o sistema SHALL verificar que todo requisito de primeira versão tem tarefa e toda tarefa tem requisito existente, aceitando requisito e dependência de outra feature (AD-010).
4. WHEN `npm run harness:next` roda THEN o sistema SHALL imprimir apenas a próxima tarefa liberada (status `pending` com todas as dependências `done`, em qualquer feature), em menos de 60 linhas.
5. WHEN o repositório é clonado THEN SHALL existir `.nvmrc` com 24, `.editorconfig` e `.gitignore` cobrindo `.env`, `dist`, `.next`, `coverage` e `playwright-report`.
6. WHEN a T1 termina THEN SHALL existir `scripts/harness.mjs` (um arquivo, sem dependências) e `docs/engineering/` com as constituições da API e da web e o fluxo de git, sem painel de progresso gerado.

**Independent Test:** Clonar em pasta limpa, rodar `npm install` e `npm run harness:check` (sem erro) e `npm run harness:next` (aponta a T2).

---

### P1: API de pé MVP (BAS-02)

**User Story:** Como desenvolvedor, quero a borda HTTP padrão da casa funcionando para que os módulos só acrescentem rotas.

**Acceptance Criteria:**

1. WHEN a API sobe THEN SHALL validar a configuração com zod e falhar cedo listando as variáveis faltantes ou inválidas, sem imprimir valores.
2. WHEN `GET /health` é chamado THEN a API SHALL responder 200.
3. WHEN ocorre um erro de rota THEN a API SHALL responder em `problem+json` (RFC 9457) com `code` fixo e `request-id`, sem a pilha de chamadas e sem vazar mensagem de erro desconhecido (500 genérico).
4. WHEN a API registra log THEN SHALL usar pino com `request-id` e redaction de campos sensíveis (`authorization`, senhas, chaves e tokens).
5. WHEN um endereço passa do limite de chamadas THEN a API SHALL responder `429` com o tempo de espera; o limite SHALL valer em todas as rotas, não só nas caras.
6. WHEN um caso de uso é definido THEN SHALL usar `defineUseCase` com o pipeline do Prospector sem Transaction e sem Idempotency (e sem o que mais depender de banco, conferido na T2); a montagem de tudo SHALL ficar em `app.ts`.
7. WHEN a API responde THEN SHALL aplicar helmet.

**Independent Test:** `curl /health` responde 200; uma rota de teste que lança erro devolve `problem+json` sem pilha; uma chamada além do limite configurado devolve `429`.

---

### P1: Contrato antes do código MVP (BAS-03)

**User Story:** Como desenvolvedor, quero um contrato OpenAPI como fonte da verdade para a web e a API nunca divergirem.

**Acceptance Criteria:**

1. WHEN o contrato é escrito THEN `packages/contract/openapi.yaml` (3.1) SHALL declarar todas as rotas e erros do desenho: `/v1/categorias`, `/v1/itens`, `/v1/itens/{id}`, `/v1/kits`, `/v1/kits/{id}`, `/v1/recomendar`, `/v1/site`, `/v1/inscricoes`, `/mcp`, `/llms.txt`, `/catalogo.json` e `/health`.
2. WHEN `npm run contract:gen` roda THEN SHALL gerar os tipos para os dois lados, e os arquivos gerados nunca são editados à mão.
3. WHEN `npm run contract:check` roda THEN SHALL falhar se os tipos gerados estiverem desatualizados em relação ao contrato.
4. WHEN a conformidade roda THEN o teste SHALL comparar as rotas registradas na API com as do contrato e validar as respostas contra ele; as rotas ainda sem implementação SHALL ficar listadas como "pendente" até a T12 e a T13.
5. WHEN um endpoint novo é criado THEN SHALL entrar primeiro no contrato.

**Independent Test:** Remover uma rota do contrato e ver o teste de conformidade falhar; `contract:check` passa com o contrato intacto.

---

### P1: Marca da Diglion e temas MVP (MAR-01, NAV-08)

**User Story:** Como visitante, quero ver a identidade da Diglion, em tema escuro ou claro, para reconhecer a casa.

**Acceptance Criteria:**

1. WHEN a web carrega THEN SHALL usar Hanken Grotesk (títulos e corpo) e Chivo Mono (rótulos) servidas do próprio site, o logo e o símbolo da Diglion, o azul `#0C67F0`, o ciano `#82E0F9` e o fundo `#08090A`.
2. WHEN a página é aberta pela primeira vez THEN o tema escuro SHALL ser o padrão, com o tema claro completo disponível.
3. WHEN a página de teste da base é aberta THEN SHALL mostrar as cores, as fontes e o logo nos dois temas, sem nenhuma fonte de fora (Inter, Geist ou Hanken).
4. WHEN um componente é escrito THEN SHALL usar só os tokens de `globals.css` (nenhum hex, raio ou espaçamento solto).
5. WHEN a web é construída THEN SHALL incluir o cliente `openapi-fetch` gerado do contrato e os textos centralizados em `lib/copy/`.

**Independent Test:** Abrir a página de teste nos dois temas e conferir cores, fontes e logo; buscar `Inter`, `Geist` e `Hanken` no CSS final sem achar.

---

### P1: Regras de camada verificadas MVP (BAS-04)

**User Story:** Como desenvolvedor, quero que a esteira quebre quando alguém furar uma camada ou um módulo.

**Acceptance Criteria:**

1. WHEN `npm run test:arch -w @skills/api` roda THEN o `dependency-cruiser` SHALL conferir as camadas de cada módulo: `domain` sem import externo; `application` só importa `domain` e `shared`; `infrastructure` e `http` não importam `http` de outro módulo; nenhum módulo importa `infrastructure` de outro.
2. WHEN o módulo `mcp` importa algo do catálogo THEN SHALL ser só da `application` do catálogo.
3. WHEN o módulo `comunidade` importa outro módulo THEN o teste de arquitetura SHALL falhar.
4. WHEN a web importa `apps/api` ou lê `conteudo/` THEN uma regra do eslint SHALL falhar.
5. WHEN uma importação proibida é criada de propósito em cada regra THEN `test:arch` (ou o `lint` da web) SHALL falhar, e voltar a passar quando ela é removida.

**Independent Test:** Criar uma importação proibida por regra, ver falhar, remover e ver passar.

---

### P1: Esteira de qualidade MVP (BAS-05, MAR-03)

**User Story:** Como dono do produto, quero que toda alteração passe por lint, tipos, testes e sensores, inclusive o detector de "cara de IA", rodando no computador por ora (sem GitHub Actions, AD-013).

**Acceptance Criteria:**

1. WHEN `npm run verify` roda THEN o sistema SHALL executar lint, tipos, testes unitários, de integração, de arquitetura e ponta a ponta, `contract:check`, `harness:check`, build, Knip e o detector do Impeccable nas telas, e gitleaks e Semgrep quando instalados.
2. WHEN a esteira roda THEN as versões das ferramentas SHALL estar travadas. O Dependabot e o GitHub Actions ficam para depois (AD-013).
3. WHEN alguém faz commit ou push THEN os hooks do git SHALL rodar a verificação rápida (commit) e o `verify` completo (push).
4. WHEN uma tela tem "cara de IA" (detector do Impeccable) THEN o `verify` SHALL falhar; a conferência visual da tela na revisão SHALL fechar o MAR-03.

**Independent Test:** Rodar `npm run verify` e ver todos os passos verdes.

---

## Edge Cases

- WHEN uma variável obrigatória está ausente THEN a API SHALL falhar na inicialização listando os nomes faltantes, nunca os valores.
- WHEN o erro lançado não é de aplicação (erro desconhecido) THEN a resposta SHALL ser 500 genérico, sem pilha e sem mensagem interna.
- WHEN `contract:check` e o contrato divergem THEN o `verify` SHALL falhar antes do commit ser enviado.

---

## Requirement Traceability

| ID | Story | Status |
|---|---|---|
| BAS-01 | Monorepo, workspaces e scripts da raiz | Verified |
| BAS-02 | API Fastify de pé: config, `/health`, `problem+json`, log, limite de chamadas, `defineUseCase` | Verified |
| BAS-03 | Contrato OpenAPI primeiro e teste de conformidade | Verified |
| BAS-04 | Regras de camada e de módulo verificadas (`test:arch`, eslint da web) | Verified |
| BAS-05 | Esteira de qualidade e sensores | Verified |
| BAS-06 | Controle por specs enxuto: harness de dois comandos e regras de engenharia | Verified |
| MAR-01 | Identidade da Diglion: logo, Alfabet + Chivo Mono, azul, ciano e fundo | Verified |
| NAV-08 | Modo claro e escuro, escuro como padrão | Verified |
| MAR-03 | Sem "cara de IA" na tela (régua do Impeccable) | Verified |

**Coverage:** 9 total.

## Success Criteria

- [ ] Setup do zero em poucos minutos seguindo o README
- [ ] Varredura de segredos (gitleaks) sem achados
- [ ] `harness:check` e `harness:next` funcionando para as 32 tarefas
