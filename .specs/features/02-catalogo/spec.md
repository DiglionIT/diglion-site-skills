# 02 Catálogo: Specification

**Escopo:** Large · **Etapa:** 2 (Catálogo) · **Tarefas:** T7 a T14
**Módulo:** `catalogo` (`domain`, `application`, `infrastructure`, `http`) · **Fonte:** [ARCHITECTURE.md](../../project/ARCHITECTURE.md) §5.1, §7, §8 · **Decisões:** AD-004, AD-005, AD-011

## Problem Statement

O catálogo é o coração do produto. Precisa transformar 73 itens de curadoria em arquivos conferidos, que a API lê e valida ao subir, e oferecer busca, recomendação, rotas de leitura e uma versão que a IA lê sem esforço. Se um arquivo estiver errado, o site não pode ir ao ar com ele.

## Goals

- [ ] 73 itens, 9 categorias e 5 kits em arquivos, carregados em memória sem erro
- [ ] Todo item no ar tem link `https` conferido e dado com data de conferência
- [ ] Busca e recomendação testadas sem rede nem arquivo (regra no `domain`)
- [ ] `/llms.txt` e `/catalogo.json` com os 73 itens

## Out of Scope

| Feature | Reason |
|---|---|
| Painel de administração | Conteúdo em arquivos no repositório (CAT-06) |
| Item reprovado na conferência | Decisão AD-005 |
| IA no servidor | Decisão AD-011: a recomendação é regra por palavras, apelidos e kits |
| Telas | Feature 03 |
| Ferramentas do MCP | Feature 04 (reutilizam os casos de uso daqui) |

**Requisitos de outras features que esta entrega em parte (lado da API):** NAV-01, NAV-02, NAV-03, NAV-04 e NAV-05 (donos: `03-site`) e MCP-05 (dono: `04-conector`). Os códigos ficam definidos na spec da feature dona; as tarefas daqui os citam em `Requirement`.

---

## User Stories

### P1: Item do catálogo MVP (CAT-01, CAT-02, CAT-04)

**User Story:** Como visitante, quero que cada item diga o que é, para que serve e como instalar, para decidir rápido.

**Acceptance Criteria:**

1. WHEN um item é carregado THEN o domínio SHALL exigir nome, tipo, categorias, "o que faz" (1 frase), "quando usar" (1 frase), custo, link principal e data da última conferência, e SHALL aceitar comando de instalação, "combina com", selo "Usamos na Diglion" e apelidos como opcionais.
2. WHEN o tipo é informado THEN SHALL ser um de Skill, Repositório, Conector (MCP), Site ou Ferramenta (`skill`, `repositorio`, `mcp`, `site`, `ferramenta`); e o custo SHALL ser Grátis, Tem plano grátis ou Pago (`gratis`, `freemium`, `pago`).
3. WHEN um item tem mais de uma categoria THEN SHALL aparecer em todas elas.
4. WHEN um item tem "combina com" THEN SHALL apontar para itens que existem.

**Independent Test:** Um item válido passa pelo domínio; cada regra quebrada gera um erro de domínio claro.

---

### P1: Nove categorias por tarefa MVP (CAT-03)

**User Story:** Como visitante, quero entrar pelo que vou fazer, e não pelo nome da tecnologia.

**Acceptance Criteria:**

1. WHEN o catálogo é carregado THEN SHALL existir exatamente as nove categorias: Produzir conteúdo, Programar com IA, Design e telas, Segurança e qualidade, Automatizar tarefas, Negócio e vendas, Documentos e apresentações, Colocar no ar e acompanhar, Economia e produtividade.
2. WHEN `GET /v1/categorias` é chamado THEN a API SHALL devolver as nove com a contagem de itens de cada uma.

**Independent Test:** A API sobe com 9 categorias e as contagens somam os itens esperados (considerando itens em mais de uma categoria).

---

### P1: Só entra item conferido MVP (CAT-05)

**User Story:** Como dono do produto, quero que nenhum item vá ao ar sem link e dados conferidos.

**Acceptance Criteria:**

1. WHEN a API sobe THEN SHALL conferir todos os itens e, se um arquivo estiver errado (campo faltando, categoria inexistente, "combina com" quebrado), a API SHALL NOT subir e SHALL dizer qual arquivo e o que falta; a publicação falha e a versão antiga continua no ar.
2. WHEN um item não tem link `https` THEN SHALL ficar marcado "link em conferência" e SHALL NOT aparecer em nenhuma rota.
3. WHEN `conferido_em` passa de 90 dias THEN a API SHALL continuar subindo e SHALL registrar o item numa lista de aviso (para o agente mensal).
4. WHEN o comando de conferência (`scripts/conferir-links.ts`) roda THEN SHALL abrir cada link, listar o que respondeu errado e atualizar `conferido_em` dos itens conferidos.
5. WHEN o lançamento se aproxima THEN os comandos `npx skills add` SHALL ser conferidos um a um numa máquina limpa; o item que falhar SHALL sair do lançamento.

**Independent Test:** Pasta de exemplo com item bom, campo faltando, categoria inexistente, "combina com" quebrado, link sem `https` e item vencido: a API sobe só nos casos permitidos.

---

### P1: Conteúdo em arquivos MVP (CAT-06)

**User Story:** Como mantenedor, quero o conteúdo em arquivos de texto, sem painel, para revisar por pedido de alteração.

**Acceptance Criteria:**

1. WHEN o conteúdo é mantido THEN SHALL existir um arquivo `.md` por item em `conteudo/itens/`, mais `conteudo/kits.md` (com os sinais de cada kit), `conteudo/categorias.md` e `conteudo/site.md` (link da comunidade).
2. WHEN a conversão do protótipo termina THEN a API SHALL subir com 73 itens, 9 categorias e 5 kits, sem nenhum erro.
3. WHEN a fonte em arquivos carrega THEN SHALL ler com `gray-matter`, passar cada item pelo domínio e manter o catálogo em memória por trás da porta `FonteDoCatalogo`.

**Independent Test:** Teste de contagem: 73 itens, 9 categorias e 5 kits.

---

### P1: Busca (lado da API) MVP

**Atende em parte:** NAV-02 e NAV-03 (donos: `03-site`).

**User Story:** Como visitante, quero que a busca encontre pelo nome, pela explicação, pela categoria e pelo apelido, mesmo sem acento.

**Acceptance Criteria:**

1. WHEN o texto é buscado THEN a busca SHALL ignorar acento e procurar no nome, na explicação, nas categorias e nos apelidos (ex.: "vídeo", "reels", "pentest").
2. WHEN há mais de um resultado THEN o nome SHALL pesar mais, os apelidos depois, e "Usamos na Diglion" SHALL desempatar.
3. WHEN há filtros THEN SHALL aceitar tipo, custo, "usamos" e categoria, e a resposta SHALL ser paginada (no máximo 100 por página).
4. WHEN a busca não acha nada THEN SHALL sugerir categorias e termos parecidos.

**Independent Test:** "legenda", "pentest", "seguranca" (sem acento), "vídeo" e o filtro de custo devolvem o esperado.

---

### P1: Recomendação (domínio) MVP

**Atende em parte:** MCP-05 (dono: `04-conector`).

**User Story:** Como Claude de quem pede ajuda, quero uma lista curta e boa para um projeto descrito em texto, com o motivo de cada item e as perguntas que faltam.

**Acceptance Criteria:**

1. WHEN a descrição do projeto chega THEN o domínio SHALL separar as palavras, compará-las com os apelidos dos itens e com os sinais de cada kit, juntar os itens dos kits encontrados com os que bateram direto e ordenar pelo peso.
2. WHEN a pessoa informa o que já tem (`ja_tenho`) THEN esses itens SHALL sair da lista.
3. WHEN a lista é montada THEN cada item SHALL trazer o motivo, escrito a partir do "quando usar" e do kit que o trouxe.
4. WHEN a descrição não diz o tipo de projeto, a linguagem ou se é conteúdo ou código THEN SHALL devolver `perguntas_pendentes`.
5. WHEN nada serve THEN a resposta SHALL trazer o link da comunidade (de `ler-site`) para a pessoa sugerir o item.

**Independent Test:** 10 descrições de projeto de exemplo (site de clínica, reels, sistema novo, ideia de negócio, automação, uma vaga e outras) dão a lista esperada; a descrição vaga devolve perguntas.

---

### P1: Rotas de leitura MVP

**Atende em parte:** NAV-01, NAV-04 e NAV-05 (donos: `03-site`) e CAT-01.

**User Story:** Como a web e o conector, quero rotas públicas e só de leitura para consultar categorias, itens, kits e a configuração do site.

**Acceptance Criteria:**

1. WHEN `GET /v1/categorias`, `/v1/itens`, `/v1/itens/{id}`, `/v1/kits`, `/v1/kits/{id}` e `/v1/site` são chamadas, e `POST /v1/recomendar` THEN cada uma SHALL chamar o seu caso de uso (`listar-categorias`, `buscar-itens`, `detalhar-item`, `listar-kits`, `abrir-kit`, `ler-site` e `recomendar`).
2. WHEN `GET /v1/itens/{id}` é chamada THEN SHALL devolver o item com "combina com" e "está nos kits".
3. WHEN um id de item ou de kit não existe THEN a API SHALL responder `404` em `problem+json` com os ids parecidos.
4. WHEN qualquer rota é chamada THEN as respostas SHALL validar contra o contrato, e cada erro do contrato SHALL ter um teste que o produz.
5. WHEN a T12 termina THEN o teste de conformidade da T3 SHALL ficar verde para estas rotas.

**Independent Test:** Todas as rotas passam na conformidade com o contrato; item e kit inexistentes devolvem 404 com sugestões.

---

### P1: Catálogo para a IA ler MVP (MCP-03)

**User Story:** Como Claude, quero um formato que eu leia sem esforço para consultar o catálogo pelo link.

**Acceptance Criteria:**

1. WHEN `GET /llms.txt` é chamado THEN SHALL devolver o catálogo em texto, com os 73 itens, cabendo em poucos milhares de palavras.
2. WHEN `GET /catalogo.json` é chamado THEN SHALL devolver a lista completa em JSON, com os 73 itens.
3. WHEN os dois são gerados THEN SHALL sair dos casos de uso `exportar-llms` e `exportar-json`, a partir da mesma fonte do catálogo.

**Independent Test:** As duas rotas respondem com os 73 itens.

---

### P3: Revisão mensal e sugestão pela comunidade (depois)

**Acceptance Criteria:**

1. WHEN o mês fecha THEN um agente SHALL conferir link quebrado, repositório arquivado e preço mudado e abrir a lista do que mudou (CAT-07). Fica para depois do lançamento.
2. WHEN o grupo do WhatsApp não der conta das sugestões THEN SHALL existir um formulário próprio de sugestão (CAT-08). Hoje as sugestões vêm pelo grupo (COM-05).

---

## Edge Cases

- WHEN a pasta de conteúdo tem um arquivo de item com front matter inválido THEN a API SHALL NOT subir e SHALL dizer o arquivo.
- WHEN o link de um item quebra depois do lançamento THEN o item SHALL continuar no ar até a Diglion aprovar a saída (o pedido de alteração é aberto na revisão mensal, CAT-07).

---

## Requirement Traceability

| ID | Story | Status |
|---|---|---|
| CAT-01 | Item com todos os campos (nome, tipo, categorias, o que faz, quando usar, custo, link, comando, combina com, selo, data) | Verified |
| CAT-02 | Cinco tipos de item | Verified |
| CAT-03 | Nove categorias por tarefa | Verified |
| CAT-04 | Item em mais de uma categoria | Verified |
| CAT-05 | Só entra item conferido (link, licença, atividade, preço com data) | Pending |
| CAT-06 | Conteúdo em arquivos no repositório, sem painel | Verified |
| MCP-03 | `/llms.txt` e `/catalogo.json` | Verified |
| CAT-07 | Revisão mensal por agente | Deferred |
| CAT-08 | Formulário próprio de sugestão | Deferred |

**Coverage:** 9 total.

## Success Criteria

- [ ] A API sobe com 73 itens, 9 categorias e 5 kits, sem erro
- [ ] Zero link quebrado e todo comando de instalação testado antes do lançamento
- [ ] Busca e recomendação passam nos casos de exemplo
