# 06 Lançamento: Specification

**Escopo:** Medium · **Etapas:** 6 (Conferência) e 7 (No ar) · **Tarefas:** T30 a T32
**Fonte:** [ARCHITECTURE.md](../../project/ARCHITECTURE.md) §6, §11 e §12 · **Depende de:** todas as features anteriores e dos pré-requisitos P2 (DNS e proxy) e P5 (Founder Pack, via T14)

## Problem Statement

Antes de abrir o site, é preciso provar que os quatro caminhos do usuário e o caminho da comunidade funcionam com a pilha inteira de verdade (web e API em Docker, sem simulação), no computador e no celular, nos dois temas. Depois, publicar em `skills.diglion.com.br` e testar o conector num Claude limpo, porque é ele que dá o aceite final do produto.

## Goals

- [ ] Os 5 caminhos passam nas 4 combinações (computador e celular, claro e escuro) contra a pilha real
- [ ] `skills.diglion.com.br` abre com HTTPS e `/llms.txt`, `/catalogo.json`, `/mcp` e `/health` respondem de fora
- [ ] O conector recomenda itens do catálogo num Claude Code novo e no claude.ai, e a Diglion aprova o lançamento

## Out of Scope

| Feature | Reason |
|---|---|
| Revisão mensal por agente | CAT-07, depois do lançamento |
| Contagem anônima | MCP-06, depois do lançamento |
| Painel, login e conta | Fora do escopo do produto |

---

## User Stories

### P1: Jornadas de ponta a ponta com a pilha inteira MVP (NAV-07, LAN-02)

**User Story:** Como dono do produto, quero ver os caminhos do usuário funcionando de verdade, no computador e no celular, para saber que o site funciona bem onde o público está.

**Acceptance Criteria:**

1. WHEN a esteira roda as jornadas THEN SHALL usar web e API reais em Docker (`docker-compose.yml`), sem simulação.
2. WHEN as jornadas rodam THEN SHALL cobrir cada caminho: categoria, busca, kit, "Claude escolhe" e o caminho da comunidade.
3. WHEN cada jornada roda THEN SHALL rodar no computador (1440) e no celular (375), nos temas claro e escuro (4 combinações).
4. WHEN as jornadas passam THEN as fotos de tela SHALL ficar salvas em `docs/lancamento/` para a Diglion ver.
5. WHEN o site é usado no celular THEN SHALL funcionar bem, já que a maior parte do público vem do Instagram (NAV-07).

**Independent Test:** Os 5 caminhos passam nas 4 combinações e as fotos de tela estão anexadas.

---

### P1: Publicação na VPS Oracle MVP (LAN-01)

**User Story:** Como dono do produto, quero o site no ar em `skills.diglion.com.br`, ao lado do site da Diglion.

**Acceptance Criteria:**

1. WHEN a publicação roda THEN SHALL existir uma imagem Docker para a web e outra para a API, publicadas na VPS ao lado do site da Diglion.
2. WHEN o proxy recebe uma chamada THEN SHALL mandar `/mcp`, `/llms.txt`, `/catalogo.json` e `/v1` para a API e o resto para a web, com HTTPS em `skills.diglion.com.br`.
3. WHEN o endereço é aberto de fora THEN SHALL abrir com HTTPS, e `/llms.txt`, `/catalogo.json`, `/mcp` e `/health` SHALL responder.
4. WHEN o conteúdo tem um arquivo de item inválido THEN a publicação SHALL falhar dizendo o que falta, e a versão anterior SHALL continuar no ar.
5. WHEN a chave do Resend é usada THEN SHALL estar no cofre do servidor, nunca no repositório.

**Independent Test:** Abrir `https://skills.diglion.com.br` de fora e chamar as quatro rotas.

---

### P1: Teste de verdade num Claude limpo MVP (LAN-03)

**User Story:** Como dono do produto, quero ver o conector funcionando num Claude de verdade antes de anunciar.

**Acceptance Criteria:**

1. WHEN o conector é ligado num Claude Code novo e no claude.ai THEN o teste SHALL pedir "vou fazer um site para uma clínica e postar reels" e registrar a conversa inteira em `.specs/features/06-lancamento/`.
2. WHEN o Claude responde THEN SHALL fazer as perguntas, recomendar itens do catálogo com o motivo, e os comandos recomendados SHALL funcionar.
3. WHEN o resultado é assistido pelo dono do produto THEN o lançamento SHALL ser aprovado (aceite manual).

**Independent Test:** A conversa registrada mostra perguntas, itens do catálogo com o motivo e comandos que funcionam.

---

## Edge Cases

- WHEN algum item falhou na conferência de links e comandos (T14) THEN SHALL sair do lançamento, e a publicação SHALL seguir sem ele.
- WHEN o DNS ou o proxy ainda não estão prontos (P2) THEN a T31 SHALL ficar bloqueada, sem afetar as tarefas anteriores.

---

## Requirement Traceability

| ID | Story | Status |
|---|---|---|
| NAV-07 | Funciona bem no celular | Pending |
| LAN-01 | Publicação em `skills.diglion.com.br` com HTTPS e rotas respondendo de fora | Pending |
| LAN-02 | Jornadas de ponta a ponta com a pilha inteira, em 4 combinações | Pending |
| LAN-03 | Teste de verdade do conector num Claude limpo e aceite do dono do produto | Pending |

**Coverage:** 4 total.

## Success Criteria

- [ ] O site está no ar, com HTTPS, e o conector foi aprovado pelo dono do produto
- [ ] Nenhum item sem link e comando testados no ar
