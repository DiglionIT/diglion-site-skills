# 03 Site: Specification

**Escopo:** Large · **Etapa:** 3 (Site) · **Tarefas:** T15 a T23
**Fonte:** [ARCHITECTURE.md](../../project/ARCHITECTURE.md) §6, [DESIGN-SYSTEM.md](../../project/DESIGN-SYSTEM.md) e o protótipo navegável aprovado · **Depende de:** `01-base` (T3, T4) e do contrato; a API real só é necessária na `06-lancamento`

## Problem Statement

A pessoa chega pelo Instagram, em celular, sabendo só o que quer fazer. As telas precisam levá-la da pergunta "O que você vai fazer?" ao comando pronto em poucos cliques, por quatro caminhos: categoria, busca, kit ou "deixa o Claude escolher". A web só mostra o que a API devolve, pelo cliente gerado do contrato.

## Goals

- [ ] As telas do protótipo, de verdade, nos temas claro e escuro, no computador e no celular
- [ ] Cada página com endereço próprio, para mandar o link no WhatsApp
- [ ] Cada tela testada contra a API simulada pelo Prism, a partir do contrato (as telas não esperam a API real)
- [ ] Nenhuma tela com "cara de IA"

## Out of Scope

| Feature | Reason |
|---|---|
| Login e conta | Decisão AD-003 (KIT-04 fica para depois) |
| Link para compartilhar o kit | KIT-03, depois |
| Comentários e nota no site | A conversa é no grupo do WhatsApp |
| Regras de catálogo, busca e recomendação | Ficam na API (feature 02) |
| Botão da comunidade e formulário de e-mail | Feature 05 (o espaço na página inicial fica reservado na T16) |

---

## User Stories

### P1: Moldura do site MVP (MAR-02)

**User Story:** Como visitante, quero um cabeçalho e um rodapé que me levem pelo site e à Diglion.

**Acceptance Criteria:**

1. WHEN qualquer página é aberta THEN o cabeçalho SHALL mostrar o logo e o menu: Categorias, Kits, Conectar ao Claude, Comunidade, Meu kit e Buscar.
2. WHEN qualquer página é aberta THEN o rodapé SHALL levar para a Diglion, e um bloco discreto SHALL levar para a Squad IA.
3. WHEN a página é aberta no computador ou no celular THEN o menu e o rodapé SHALL aparecer e funcionar.

**Independent Test:** O teste no navegador acha o menu e o rodapé, no computador e no celular.

---

### P1: Página inicial MVP (NAV-01)

**User Story:** Como visitante, quero uma pergunta simples e uma busca no centro para começar pelo que vou fazer.

**Acceptance Criteria:**

1. WHEN a página inicial é aberta THEN SHALL mostrar a busca no centro e a pergunta "O que você vai fazer?" com as nove categorias.
2. WHEN as categorias aparecem THEN cada uma SHALL mostrar a contagem certa de itens e levar à sua página.
3. WHEN a página inicial é aberta THEN SHALL mostrar também os kits e o bloco "Deixe o seu Claude escolher".
4. WHEN a T16 termina THEN o espaço da comunidade SHALL ficar reservado para a feature 05.

**Independent Test:** As 9 categorias aparecem com a contagem certa e cada uma leva à sua página.

---

### P1: Página da categoria MVP (NAV-03)

**User Story:** Como visitante, quero filtrar os itens de uma categoria por tipo e custo.

**Acceptance Criteria:**

1. WHEN a página da categoria é aberta THEN SHALL listar os itens, já ordenados pelos que a Diglion mais recomenda.
2. WHEN o visitante usa os filtros de tipo, custo e "Usamos na Diglion" THEN a lista e a contagem SHALL mudar.
3. WHEN o visitante clica em "Limpar filtros" THEN SHALL voltar tudo ao estado inicial.

**Independent Test:** Cada filtro muda a lista e a contagem; "Limpar filtros" volta tudo.

---

### P1: Página do item MVP (NAV-04)

**User Story:** Como visitante, quero ver tudo de um item e copiar o comando de instalação.

**Acceptance Criteria:**

1. WHEN a página do item é aberta THEN SHALL mostrar o que faz, quando usar, o comando de instalação com botão Copiar, o link, a ficha, "combina com" e "está nos kits".
2. WHEN o visitante clica em Copiar THEN SHALL copiar o comando exato.
3. WHEN o item não tem comando de instalação THEN SHALL mostrar "Abrir repositório" (ou o link equivalente).
4. WHEN o id não existe THEN SHALL mostrar a página "não achei", com a busca.

**Independent Test:** O Copiar copia o comando exato; item sem comando mostra "Abrir repositório"; id inexistente mostra "não achei".

---

### P1: Kits prontos MVP (NAV-05)

**User Story:** Como visitante, quero um pacote pronto por jornada (ex.: "Vou criar um site") com os itens em ordem de uso.

**Acceptance Criteria:**

1. WHEN a lista de kits é aberta THEN SHALL mostrar os 5 kits.
2. WHEN a página de um kit é aberta THEN SHALL mostrar os itens em ordem de uso, com "Guardar todos" e "Copiar a instalação".
3. WHEN o visitante copia a instalação THEN o texto copiado SHALL trazer os comandos de todos os itens do kit.

**Independent Test:** Os 5 kits abrem, e a instalação copiada tem os comandos de todos os itens.

---

### P1: Busca na tela MVP (NAV-02)

**User Story:** Como visitante, quero digitar o nome e ver o resultado enquanto digito.

**Acceptance Criteria:**

1. WHEN o visitante aperta `/` THEN a janela de busca (`cmdk`) SHALL abrir.
2. WHEN o visitante digita THEN os resultados SHALL aparecer enquanto digita, buscando no nome, na explicação, na categoria e nos apelidos.
3. WHEN o visitante usa as setas e Enter THEN SHALL abrir o item escolhido, sem usar o mouse.

**Independent Test:** Dá para usar só pelo teclado, do `/` até abrir o item.

---

### P1: Meu kit MVP (KIT-01, KIT-02)

**User Story:** Como visitante, quero guardar itens e levar os comandos de tudo de uma vez, sem criar conta.

**Acceptance Criteria:**

1. WHEN o visitante clica em "Guardar" em um item THEN o item SHALL entrar no Meu kit, que fica no navegador, sem login.
2. WHEN a página é recarregada THEN o que foi guardado SHALL continuar lá.
3. WHEN o navegador bloqueia o armazenamento THEN o Meu kit SHALL funcionar na hora, sem lembrar depois e sem dar erro.
4. WHEN o visitante abre o Meu kit THEN SHALL poder tirar itens, usar "Instalar tudo" (os comandos de todas as skills de uma vez) e copiar um prompt pronto para colar no Claude.

**Independent Test:** O que foi guardado continua lá depois de recarregar a página; com o armazenamento bloqueado, funciona sem erro.

---

### P1: Conectar ao Claude MVP (MCP-01, MCP-02)

**User Story:** Como visitante, quero um passo a passo para ligar o catálogo ao meu Claude, ou um prompt pronto se eu não quiser instalar nada.

**Acceptance Criteria:**

1. WHEN a página Conectar ao Claude é aberta THEN SHALL mostrar o comando de instalação do conector, o passo a passo para Claude Code, Claude Desktop e claude.ai e a conversa de exemplo.
2. WHEN o visitante prefere não instalar nada THEN a página SHALL oferecer o prompt pronto "conecte o catálogo e me ajude a escolher", que manda o Claude ler o site pelo link.
3. WHEN o visitante clica nos dois botões Copiar THEN SHALL entregar o texto exato do comando do conector e do prompt pronto definidos no ARCHITECTURE §8.

**Independent Test:** Os dois botões Copiar entregam o texto exato.

---

### P1: Link bonito no WhatsApp e no Google MVP (NAV-06)

**User Story:** Como visitante, quero mandar o link de qualquer página e ver uma prévia clara.

**Acceptance Criteria:**

1. WHEN qualquer página é compartilhada THEN SHALL ter endereço próprio, título, descrição e imagem de compartilhamento.
2. WHEN a página de um item é compartilhada THEN o título SHALL trazer o nome do item.
3. WHEN o Google lê o site THEN SHALL existir o mapa do site.

**Independent Test:** A página de um item mostra o nome dele no título, e a imagem de prévia sai certa.

---

### P3: Kit compartilhável e conta (depois)

**Acceptance Criteria:**

1. WHEN o visitante monta o Meu kit THEN SHALL poder gerar um link para compartilhar (KIT-03).
2. WHEN o visitante quer o kit em outro aparelho THEN SHALL poder criar uma conta (KIT-04). Os dois ficam para depois do lançamento e, se guardarem dado, entra Postgres atrás de uma porta nova.

---

## Edge Cases

- WHEN a API está fora do ar THEN a web SHALL mostrar a última versão guardada (as páginas ficam guardadas por 5 minutos), ou "voltamos em instantes".
- WHEN a busca não acha nada THEN SHALL mostrar "Nada para X" com sugestões de categorias e termos (e o espaço da comunidade para a feature 05).
- WHEN um item ou kit não existe THEN SHALL mostrar a página "não achei", com a busca.

---

## Requirement Traceability

| ID | Story | Status |
|---|---|---|
| NAV-01 | Página inicial com busca e as nove categorias | Verified |
| NAV-02 | Busca instantânea com atalho `/` | Verified |
| NAV-03 | Página da categoria com filtros | Verified |
| NAV-04 | Página do item com botão Copiar | Verified |
| NAV-05 | Kits prontos com itens em ordem de uso | Verified |
| NAV-06 | Endereço próprio e prévia de compartilhamento em cada página | Verified |
| KIT-01 | Guardar itens no Meu kit, sem login | Verified |
| KIT-02 | Instalar tudo e prompt para o Claude | Verified |
| MCP-01 | Página Conectar ao Claude (comando e passo a passo) | Verified |
| MCP-02 | Prompt pronto para quem não quer instalar nada | Verified |
| MAR-02 | Rodapé e bloco discreto levando à Diglion (Squad IA) | Verified |
| KIT-03 | Link para compartilhar o kit | Deferred |
| KIT-04 | Conta para salvar o kit entre aparelhos | Deferred |

**Coverage:** 13 total.

## Success Criteria

- [x] Os caminhos "categoria", "busca" e "kit" completos no computador (1440) e no celular (375), nos dois temas
- [ ] A conferência visual de cada tela passa na régua do Impeccable (MAR-03)
