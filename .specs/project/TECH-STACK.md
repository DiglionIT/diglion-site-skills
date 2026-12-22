# Stack do Diglion Skills

**Status:** Proposta v2 (AD-002), a aprovar. É a variante enxuta da stack do Diglion Prospector: Node/TypeScript, contrato OpenAPI, camadas por módulo, **sem banco, sem fila e sem login**.
**Base:** repositório `diglion-prospector` (`origin/develop`): `packages/config`, `scripts/harness/`, `apps/api/src/http` e `shared`, `.dependency-cruiser.cjs`, `packages/contract`, esteira e Dockerfiles.

> **Por que TypeScript, e não JS puro:** é JavaScript com tipos, no mesmo runtime. Sem tipos, nada garante que a web e a API continuem falando a mesma língua pelo contrato OpenAPI, e o shadcn/ui e os testes de arquitetura também dependem deles.

---

## 1. Princípios (herdados do Prospector)

1. **Spec antes de código.** Nenhuma tarefa sem requisito; nenhum código sem tarefa.
2. **Contrato antes de implementação.** `packages/contract/openapi.yaml` (OpenAPI 3.1) é o ponto de encontro entre web e API; os tipos dos dois lados são gerados dele.
3. **O design system é lei.** Nenhum hex, raio ou espaçamento solto; tudo sai dos tokens ([DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md)).
4. **A web não tem regra.** Ela mostra o que a API devolve, pelo cliente tipado. Nunca lê `conteudo/`.
5. **Camadas testadas.** A regra de dependência entre camadas e módulos quebra a esteira se for furada.

## 2. Simples hoje, escalável amanhã

| Decisão | Simples agora | Como escala sem reescrever |
|---|---|---|
| **Monólito modular** (um código de API) | Um deploy, uma base de testes | Módulos com fronteira (pastas e regra de dependência testada); extrair um módulo vira serviço quando doer |
| **Catálogo em arquivos, em memória** | Sem banco; 72 itens ocupam poucos KB e a conferência acontece ao subir | A porta `FonteDoCatalogo` permite trocar por Postgres sem mexer no domínio |
| **E-mails no Resend** | Nada para guardar nem fazer backup | A porta `ListaDeEmail` permite trocar o provedor |
| **Serviços stateless** | Sem sessão; réplicas atrás do proxy sem mudança | Mais instâncias de web e API |
| **Páginas guardadas por 5 min** | Rápidas e boas para o Google | Item novo aparece sem republicar a web |
| **Docker numa VPS** | Mesmo servidor e jeito de publicar do site da Diglion | Imagens rodam iguais em qualquer orquestrador |

## 3. Stack

### Web: `apps/web`

| Item | Escolha |
|---|---|
| Framework | **Next.js 16**, App Router, Server Components |
| Linguagem | TypeScript `strict` + `noUncheckedIndexedAccess` |
| UI | **shadcn/ui + Tailwind v4** (CSS-first), com os tokens da marca do site da Diglion |
| Fontes | Alfabet (títulos e corpo) e Chivo Mono (rótulos), servidas do próprio site, sem fonte de fora |
| Dados | `openapi-typescript` + `openapi-fetch` (cliente gerado do contrato) nos Server Components |
| Busca na tela | `cmdk` (janela de busca com o atalho `/`) |
| Formulário de e-mail | Server Action que chama `POST /v1/inscricoes` |
| Meu kit | Armazenamento no navegador, sem conta |
| Textos | Centralizados em `lib/copy/` |
| Testes | Playwright contra a API simulada (Prism) a partir do contrato |

Itens herdados do Prospector (ícones, tema claro e escuro) são conferidos na T4, antes de entrar.

### API: `apps/api`

| Item | Escolha |
|---|---|
| Runtime | **Node.js 24 LTS** |
| HTTP | **Fastify 5** (+ `@fastify/helmet`, `@fastify/rate-limit`) |
| Arquitetura | Clean Architecture modular + CQRS: `domain / application / infrastructure / http` por módulo (`catalogo`, `mcp`, `comunidade`) |
| Casos de uso | `defineUseCase`, com o pipeline do Prospector sem Transaction e sem Idempotency (não há banco) |
| Validação e config | `zod`; a configuração é validada ao subir e a API falha cedo listando o que falta |
| Catálogo | `gray-matter` lendo `conteudo/`; conferência ao subir; catálogo em memória |
| MCP | SDK oficial do MCP em TypeScript, transporte HTTP, sem estado (pacote e versão a conferir na T24) |
| E-mail | Resend (Audience com confirmação por e-mail) |
| Erros | Catálogo de erros mapeado para **RFC 9457 `problem+json`**, com `code` fixo |
| Logs | pino (JSON), com `request-id` e redaction de campos sensíveis |
| Contrato | Rotas registradas conferidas contra o `openapi.yaml`; respostas validadas contra ele |

### Fora da stack (decidido)

Banco de dados, Kysely, pg-boss, worker, n8n, login e IA no servidor. Ver AD-004 e AD-011.

## 4. Testes e qualidade

| Item | Escolha |
|---|---|
| Unitário e integração | Vitest (`fastify.inject` para as rotas e um cliente MCP de teste para o conector) |
| Arquitetura | dependency-cruiser (API) e regra de eslint (web) |
| Contrato | Teste de conformidade rotas ↔ `openapi.yaml` e `contract:check` |
| Ponta a ponta | Playwright; Prism serve o contrato nas telas; pilha inteira em Docker nas jornadas finais |
| Sensores locais (`npm run verify`) | Impeccable (detector nas telas), Knip, Semgrep e gitleaks quando instalados; Dependabot fica para depois |
| Esteira no GitHub | GitHub Actions em cada pull request e push em `main`: `verify` e `jornadas`, sem deploy (AD-025) |

Convenção completa em [TESTING.md](../codebase/TESTING.md).

## 5. Estrutura do repositório

```
diglion-site-skills/
├── .specs/                          # especificação (spec-driven)
├── docs/engineering/                # constituições da API e da web, harness, fluxo de git
├── packages/
│   ├── contract/                    # openapi.yaml + tipos gerados
│   └── config/                      # tsconfig.base, eslint, prettier
├── apps/
│   ├── web/                         # Next.js 16: app/, components/, lib/{copy,...}
│   └── api/
│       ├── src/
│       │   ├── server.ts · app.ts   # borda HTTP e montagem
│       │   ├── shared/              # erros, defineUseCase, config, contexto
│       │   └── modules/{catalogo,mcp,comunidade}/{domain,application,infrastructure,http}
│       ├── .dependency-cruiser.cjs
│       └── test/
├── conteudo/                        # itens/*.md, kits.md, categorias.md, site.md
├── scripts/{harness.mjs,conferir-links.ts}
├── docker/ · deploy/ · docker-compose.yml
├── .githooks
├── CLAUDE.md · README.md
```

## 6. Deploy

- Uma imagem Docker para a web e outra para a API, publicadas na VPS Oracle ao lado do site da Diglion.
- O proxy manda `/mcp`, `/llms.txt`, `/catalogo.json` e `/v1` para a API e o resto para a web, com HTTPS em `skills.diglion.com.br`.
- Qual proxy a VPS usa (Caddy ou nginx) e a entrada de DNS são o pré-requisito P2.
- A chave do Resend fica no cofre do servidor; `.env` nunca é versionado.
- Se a publicação receber um arquivo de item inválido, a API não sobe e a publicação falha dizendo o que falta; a versão anterior continua no ar.

## 7. Dependências principais

**web:** `next`, `react`, `react-dom`, `tailwindcss@4`, `@tailwindcss/postcss`, shadcn (via CLI), `cmdk`, `openapi-fetch`.
**api:** `fastify`, `@fastify/helmet`, `@fastify/rate-limit`, `zod`, `pino`, `gray-matter`, `resend`, SDK do MCP.
**dev:** `typescript`, `tsx`, `vitest`, `@playwright/test`, `@stoplight/prism-cli`, `dependency-cruiser`, `openapi-typescript`, `ajv`, `eslint`, `prettier`, `knip`.

## 8. Quando NÃO usar esta stack

- O catálogo passar a ter escrita de usuário (comentário, voto, kit salvo): aí entra banco atrás de uma porta nova, como no Prospector.
- O site virar só conteúdo estático sem MCP nem busca: Next.js sozinho bastaria.
