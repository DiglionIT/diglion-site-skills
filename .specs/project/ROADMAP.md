# Roadmap

**Current Milestone:** M1 Base (pronta para execução: `.specs/features/01-base/tasks.md`)
**Status:** Specs escritas (2026-12-19), a aprovar. Próximo passo: T1.

As 7 etapas do plano viram 6 features (as etapas 6 e 7 ficam juntas em `06-lancamento`). Cada feature tem `spec.md` e `tasks.md` em `.specs/features/<id>/`; só a `01-base` tem `design.md`, porque as demais seguem o desenho do [ARCHITECTURE.md](./ARCHITECTURE.md). A numeração das tarefas é global (T1 a T32).

**Pré-requisitos da Diglion (não são tarefas de código):** P1 a P5, no [STATE.md](./STATE.md).

---

## M0 Especificação

**Goal:** Produto especificado, stack escolhida, desenho quebrado em tarefas.

- PROJECT, ROADMAP, STATE, ARCHITECTURE, TECH-STACK, DESIGN-SYSTEM, TESTING: COMPLETE (rascunho)
- 6 specs de feature com tarefas T1 a T32: COMPLETE (rascunho)
- Aprovação do desenho v2 pelo dono do produto: PENDING

---

## M1 Base (Etapa 1)

**Goal:** Monorepo de pé, com camadas, contrato, marca, specs e esteira. Um `/health` responde e o `npm run verify` roda verde.

**[01] Base** (`01-base`), T1 a T6: PLANNED

- Monorepo, scripts, `packages/config`, harness de specs (T1)
- API Fastify de pé com erros `problem+json`, log, limite de chamadas e `defineUseCase` (T2)
- Contrato OpenAPI e teste de conformidade (T3)
- Web Next 16 com a marca, temas claro e escuro e fontes próprias (T4)
- Testes de arquitetura (T5) e esteira local de qualidade (T6)

---

## M2 Catálogo (Etapa 2)

**Goal:** Os 72 itens viram arquivos conferidos, com busca, recomendação e rotas testadas.

**[02] Catálogo** (`02-catalogo`), T7 a T14: PLANNED

- Domínio, fonte em arquivos e conversão do protótipo (T7 a T9)
- Busca e recomendação no domínio (T10, T11)
- Rotas de leitura, `/llms.txt` e `/catalogo.json` (T12, T13)
- Conferência de links e comandos antes do lançamento (T14, depende de P5)

---

## M3 Site (Etapa 3)

**Goal:** As telas do protótipo, de verdade, testadas contra a API simulada.

**[03] Site** (`03-site`), T15 a T23: PLANNED

- Moldura, página inicial, categoria, item, kits (T15 a T19)
- Busca na tela, Meu kit, Conectar ao Claude (T20 a T22)
- Prévia de link e mapa do site (T23)

---

## M4 Conector (Etapa 4)

**Goal:** O Claude consulta o catálogo pelo MCP. Anda junto com a Etapa 3 depois da T12.

**[04] Conector** (`04-conector`), T24 a T26: PLANNED

- Rota `/mcp` com o SDK oficial (T24), ferramentas de consulta (T25) e `recomendar` (T26)

---

## M5 Comunidade e e-mail (Etapa 5)

**Goal:** Grupo do WhatsApp e e-mail semanal ligados, sem travar o uso.

**[05] Comunidade** (`05-comunidade`), T28 no lançamento; T27 e T29 adiadas para a versão 2 (AD-022)

- Botão da comunidade nos cinco lugares (T28; sem link do grupo, o botão some, P3)
- Versão 2: inscrição no e-mail da semana (T27, depende de P4) e formulário na página inicial (T29)

---

## M6 Lançamento (Etapas 6 e 7)

**Goal:** Os caminhos testados no computador e no celular e `skills.diglion.com.br` no ar, testado num Claude de verdade.

**[06] Lançamento** (`06-lancamento`), T30 a T32: PLANNED

- Jornadas de ponta a ponta com a pilha inteira em Docker, 4 combinações (T30)
- Publicação na VPS Oracle (T31, depende de P2)
- Teste de verdade num Claude limpo e aceite do dono do produto (T32)

---

## Depois do lançamento (viram tarefas quando o site estiver no ar)

CAT-07 (revisão mensal por agente), CAT-08 (formulário de sugestão), KIT-03 e KIT-04 (kit compartilhável e conta), MCP-06 (contagem anônima), NEWS-03 (e-mail da semana montado por agente). Ficam como `Deferred` nas specs.

---

## Critérios de sucesso do MVP

| # | Critério | Feature(s) |
|---|---|---|
| 1 | Os quatro caminhos do usuário funcionam no computador (1440) e no celular (375), nos temas claro e escuro | 03, 04, 05, 06 |
| 2 | Os 72 itens estão no ar, cada um com link `https` aberto e comando de instalação testado | 02, 06 |
| 3 | O conector MCP e o `/llms.txt` deixam o Claude recomendar itens do catálogo, com o motivo e as perguntas que faltam | 02, 04, 06 |
| 4 | Item com arquivo errado nunca chega ao ar (a API não sobe e a publicação falha) | 02 |
| 5 | Comunidade e e-mail semanal aparecem sem travar o uso; sem link do grupo, o botão some e nada quebra | 05 |
| 6 | Nenhuma tela com "cara de IA" e nenhuma fonte de fora da marca | 01, 03 |
| 7 | O `npm run verify` roda verde: lint, tipos, testes, arquitetura, contrato, harness, build e sensores | 01 |
