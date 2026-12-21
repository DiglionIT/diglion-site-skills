# 04 Conector: Specification

**Escopo:** Medium · **Etapa:** 4 (Conector) · **Tarefas:** T24 a T26
**Módulo:** `mcp` (`http`, `application`; sem domínio próprio) · **Fonte:** [ARCHITECTURE.md](../../project/ARCHITECTURE.md) §5.2 e §8 · **Decisões:** AD-004, AD-011 · **Depende de:** `02-catalogo` (T12)

## Problem Statement

O MCP é uma "tomada" que liga o Claude a um serviço. Com a tomada do catálogo ligada, a pessoa escreve no Claude "vou fazer um app de agendamento, o que eu instalo?" e o Claude consulta o catálogo sozinho, faz duas ou três perguntas e devolve a lista com o porquê de cada item e os comandos. O conector é só mais uma borda do catálogo: não tem regra própria.

## Goals

- [ ] Um conector MCP remoto (HTTP), só de leitura, sem login e sem estado
- [ ] Seis ferramentas que chamam os casos de uso do catálogo e nada mais
- [ ] Nenhum dado da pessoa guardado
- [ ] Testado num Claude de verdade antes do lançamento (feature 06)

## Out of Scope

| Feature | Reason |
|---|---|
| Domínio próprio do módulo | O módulo `mcp` só usa a `application` do catálogo |
| IA no servidor | Decisão AD-011: quem "pensa" é o Claude da pessoa |
| Login e escrita | O conector só lê |
| Contagem do que é mais buscado | MCP-06, depois do lançamento |

---

## User Stories

### P1: Endereço do conector MVP (MCP-04)

**User Story:** Como pessoa que usa Claude Code, Claude Desktop ou claude.ai, quero instalar o conector uma vez e usá-lo em qualquer conversa.

**Acceptance Criteria:**

1. WHEN o conector é instalado com `claude mcp add --transport http diglion-skills https://skills.diglion.com.br/mcp` THEN a rota `/mcp` SHALL responder pelo transporte HTTP do SDK oficial do MCP em TypeScript.
2. WHEN um cliente MCP de teste conecta THEN SHALL listar as seis ferramentas.
3. WHEN uma chamada chega THEN o conector SHALL NOT guardar estado entre chamadas e SHALL NOT pedir login.
4. WHEN um endereço passa do limite de chamadas próprio do `/mcp` THEN o conector SHALL responder "tente em instantes".
5. WHEN a T24 começa THEN a documentação oficial SHALL ser conferida (versão atual do SDK e como plugar o transporte no Fastify) antes de qualquer código.

**Independent Test:** Um cliente MCP de teste conecta e lista as ferramentas; passar do limite devolve "tente em instantes".

---

### P1: Ferramentas de consulta MVP (MCP-04)

**User Story:** Como Claude, quero ferramentas de leitura para navegar o catálogo.

**Acceptance Criteria:**

1. WHEN `listar_categorias` é chamada THEN SHALL devolver as nove categorias com quantos itens tem cada.
2. WHEN `buscar` é chamada com `texto` e, opcionalmente, `categoria`, `tipo` e `custo` THEN SHALL devolver no máximo 10 itens resumidos.
3. WHEN `detalhar` é chamada com `id` THEN SHALL devolver o item completo (o que faz, quando usar, comando, link, combina com).
4. WHEN `listar_kits` e `abrir_kit` são chamadas THEN SHALL devolver os kits prontos e os itens de cada um, em ordem.
5. WHEN o `id` de `detalhar` ou `abrir_kit` não existe THEN SHALL devolver os ids parecidos.
6. WHEN qualquer ferramenta roda THEN SHALL chamar só o caso de uso do catálogo, sem guardar dado da pessoa.

**Independent Test:** Cada ferramenta é chamada de verdade no teste; um id inexistente devolve os ids parecidos; a busca devolve no máximo 10 itens.

---

### P1: Ferramenta de recomendação MVP (MCP-05)

**User Story:** Como Claude, quero descrever o projeto da pessoa e receber a lista de itens que servem, com o motivo e as perguntas que faltam.

**Acceptance Criteria:**

1. WHEN `recomendar` é chamada com `projeto` e, opcionalmente, `ja_tenho` THEN SHALL devolver a lista ordenada de itens com o motivo de cada um.
2. WHEN a descrição é vaga THEN SHALL devolver `perguntas_pendentes` (ex.: "qual a linguagem?"), para o Claude perguntar à pessoa antes de fechar a lista.
3. WHEN nada serve THEN SHALL devolver o link da comunidade (de `ler-site`) para a pessoa sugerir o item.
4. WHEN os 10 casos de exemplo do domínio passam pelo conector THEN SHALL dar o mesmo resultado.

**Independent Test:** Os mesmos 10 casos da recomendação do domínio passam pelo conector.

---

### P3: Contagem anônima (depois)

**Acceptance Criteria:**

1. WHEN o MCP é consultado THEN o sistema SHALL medir o que é mais buscado, sem guardar dado pessoal, para orientar a curadoria (MCP-06). Fica para depois do lançamento e, por guardar dado, entra Postgres atrás de uma porta nova.

---

## Edge Cases

- WHEN o excesso de chamadas é por endereço THEN o conector SHALL responder `429` com o tempo de espera, e o Claude avisa e tenta de novo.
- WHEN o catálogo não achou nada em `buscar` THEN a resposta SHALL trazer o link da comunidade (mesma ideia do COM-05).

---

## Requirement Traceability

| ID | Story | Status |
|---|---|---|
| MCP-04 | Conector MCP remoto (HTTP), só de leitura, sem login, com as seis ferramentas | Verified |
| MCP-05 | `recomendar` faz perguntas sobre o projeto antes de responder | Verified |
| MCP-06 | Contagem anônima do que é mais buscado | Deferred |

**Coverage:** 3 total.

## Success Criteria

- [x] Um cliente MCP de teste usa as seis ferramentas e recebe respostas válidas
- [x] Nenhuma ferramenta guarda ou devolve dado da pessoa
