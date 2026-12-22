# Arquitetura: Diglion Skills

**Status:** Draft v2 (19/12/2026), a aprovar. Usa a base técnica do Diglion Prospector.
**Requisitos:** `.specs/features/*/spec.md` · **Stack:** [TECH-STACK.md](./TECH-STACK.md) · **UI:** [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md) · **Decisões:** [STATE.md](./STATE.md)

---

## 1. Visão geral

O Diglion Skills usa **a mesma stack e o mesmo jeito de trabalhar do Diglion Prospector**, em **três peças num repositório só**:

| Peça | Responsabilidade | NÃO faz |
|---|---|---|
| **web** (Next.js 16) | Mostra as telas. Server Components leem a API pelo cliente gerado do contrato | Regra de catálogo; ler `conteudo/`; importar a API |
| **API** (Fastify 5) | Toda a regra: catálogo, busca, recomendação, conector MCP e inscrição no e-mail | Guardar estado em banco; usar IA no servidor |
| **contrato** (OpenAPI 3.1) | O acordo entre as duas. A web só fala com a API por ele | Conter lógica |

- **A linguagem é TypeScript.** Sem tipos, nada garante que a web e a API continuem falando a mesma língua.
- **Organização por camadas** dentro de cada módulo da API: `domain` (as regras), `application` (os casos de uso), `infrastructure` (arquivos e Resend) e `http` (as rotas). Um teste de arquitetura quebra a esteira se alguém furar uma camada.
- **Controle por specs dentro do repositório**, em `.specs/`, com o mesmo kit do Prospector: features com requisito e tarefas, `STATE.md` e scripts que conferem se toda tarefa aponta para um requisito e dizem qual é a próxima.
- **Continua sem banco de dados.** Cada item do catálogo é um arquivo de texto, e quem guarda os e-mails é o Resend. É a única diferença de peso para o Prospector (ver §10).

> **NestJS:** o pedido original citava "Next e Nest", mas o Prospector usa **Fastify**, e não Nest. A decisão foi seguir o Prospector como ele é (AD-002).

---

## 2. Diagramas

```mermaid
flowchart LR
  subgraph repo[Repositório diglion-site-skills]
    C[conteudo/*.md<br/>um arquivo por item]
    subgraph api[apps/api · Fastify]
      CAT[módulo catálogo]
      MCP[módulo mcp]
      COM[módulo comunidade]
    end
    K[packages/contract<br/>openapi.yaml]
    W[apps/web · Next.js<br/>só telas]
  end
  C --> CAT
  CAT --> MCP
  W -- cliente gerado do contrato --> api
  K -. tipos .-> W
  K -. tipos .-> api
  MCP --> CL[Claude da pessoa]
  CAT --> L[/llms.txt e /catalogo.json/] --> CL
  COM --> RS[Resend<br/>e-mail da semana]
  W --> G[Grupo da Comunidade<br/>no WhatsApp]
  R[Agente mensal] -.pedido de alteração.-> C
```

---

## 3. O que reaproveita

| O quê | De onde | Como usa |
|---|---|---|
| Monorepo, `package.json` da raiz e `packages/config` (tsconfig, eslint, prettier) | Prospector | Cópia direta, trocando `@prospector` por `@skills` |
| API Fastify: `server.ts`, erros em `problem+json`, `request-id`, log com pino, limite de chamadas, `defineUseCase` | Prospector `apps/api/src/http` e `shared` | Mesma borda e mesmo pipeline dos casos de uso, sem as partes de banco, fila e login |
| Regras de camada (`.dependency-cruiser.cjs`) | Prospector | Mesmas regras, com os três módulos daqui |
| Contrato OpenAPI, `contract:gen` e teste de conformidade | Prospector `packages/contract` | Mesmo fluxo: primeiro o contrato, depois o código |
| Web Next 16 com shadcn, Tailwind v4, `openapi-fetch` e `lib/copy/` | Prospector `apps/web` | Mesma base, com a marca do site da Diglion no lugar do design da intranet |
| Controle por specs: `.specs/`, `CLAUDE.md`, `docs/engineering/` e `scripts/harness.mjs` | Prospector, simplificado | A ideia que já roda lá (rastreio de requisitos e "próxima tarefa"), sem painel e sem agentes de revisão, para gastar poucos tokens |
| Fontes, logo e paleta | Identidade visual do site da Diglion | MAR-01 |
| Telas, textos e busca | Protótipo navegável aprovado | Viram o modelo das páginas |
| Dados iniciais | `dados.js` do protótipo | Convertidos uma vez para os 73 arquivos de item |
| Publicação em Docker na VPS Oracle | Site institucional da Diglion | Mesmo servidor e mesmo jeito de publicar |

---

## 4. O repositório

| Caminho | Papel |
|---|---|
| `apps/web` | Next.js 16 (App Router). Só telas; os dados vêm da API pelo cliente gerado do contrato |
| `apps/api` | Fastify 5. Módulos `catalogo`, `mcp` e `comunidade`, cada um com `domain / application / infrastructure / http` |
| `packages/contract` | `openapi.yaml` (OpenAPI 3.1) e os tipos gerados para os dois lados |
| `packages/config` | tsconfig, eslint e prettier compartilhados |
| `conteudo/` | Um arquivo `.md` por item (`conteudo/itens/`), mais `kits.md`, `categorias.md` e `site.md` (link da comunidade) |
| `.specs/` | O projeto (visão, roteiro, estado, arquitetura, stack, design) e uma pasta por feature com `spec.md` e `tasks.md` (e `design.md` quando há decisão nova) |
| `docs/engineering/` | As regras da API e da web (constituições) e o fluxo de git |
| `scripts/harness.mjs` | `harness:check` (todo requisito tem tarefa e toda tarefa tem requisito) e `harness:next` (imprime só a próxima tarefa liberada) |
| `CLAUDE.md`, `.specs/HANDOFF.md` | O que a IA lê antes de começar e onde a última sessão parou |

### Features e etapas

Cada etapa do roteiro é uma feature numerada em `.specs/features/`, no formato do Prospector:

| Feature | Etapa | Tarefas |
|---|---|---|
| `01-base` | 1 · Base | T1 a T6 |
| `02-catalogo` | 2 · Catálogo | T7 a T14 |
| `03-site` | 3 · Site | T15 a T23 |
| `04-conector` | 4 · Conector | T24 a T26 |
| `05-comunidade` | 5 · Comunidade e e-mail | T27 a T29 |
| `06-lancamento` | 6 · Conferência e 7 · No ar | T30 a T32 |

Os códigos de requisito (CAT, NAV, KIT, MCP, COM, NEWS, MAR) são os da visão de produto; BAS e LAN são técnicos (ver STATE.md, AD-009).

---

## 5. A API, módulo a módulo

Regras de camada (as mesmas do Prospector):

- **domain** não importa nada de fora;
- **application** fala com o mundo só por interfaces, as "portas";
- **infrastructure** implementa as portas;
- **http** só valida o formato e chama o caso de uso;
- um módulo usa outro só pelos casos de uso públicos dele;
- a montagem de tudo fica em `app.ts`.

O `dependency-cruiser` confere essas regras em `npm run test:arch`. Além disso: `mcp` só usa a `application` do catálogo, e `comunidade` não importa nenhum outro módulo.

### 5.1 Catálogo (o coração)

- **domain:**
  - `Item`, `Kit` e `Categoria`, com as regras de conferência;
  - a busca (pesos e acento);
  - a recomendação (sinais por kit, motivos, perguntas pendentes).
- **application:** só consultas: `listar-categorias`, `buscar-itens`, `detalhar-item`, `listar-kits`, `abrir-kit`, `recomendar`, `exportar-llms`, `exportar-json` e `ler-site`.
- **Porta e infrastructure:** a porta é `FonteDoCatalogo`. A implementação `FonteEmArquivos` lê `conteudo/` com `gray-matter` e confere tudo **ao subir**. Se um arquivo estiver errado, a API não sobe e a publicação falha dizendo o que falta. Depois de carregado, o catálogo fica em memória (73 itens, poucos KB).
- **http:** as rotas `/v1/*`, `/llms.txt` e `/catalogo.json`.

### 5.2 Conector MCP

- **http:** a rota `/mcp` (MCP-04), com o SDK oficial em TypeScript pelo transporte HTTP. Não guarda estado entre chamadas e não pede login.
- **application:** as ferramentas são `listar_categorias`, `buscar`, `detalhar`, `listar_kits`, `abrir_kit` e `recomendar`. Cada uma chama o caso de uso do catálogo e nada mais. Este módulo não tem domínio próprio.
- **Proteção:** limite de chamadas por endereço e no máximo 10 itens por busca.

| Ferramenta | O que faz | Entrada | Saída |
|---|---|---|---|
| `listar_categorias` | As nove categorias com quantos itens tem cada | nenhuma | lista |
| `buscar` | Busca por texto, com filtro opcional de categoria, tipo e custo | `texto`, `categoria?`, `tipo?`, `custo?` | até 10 itens resumidos |
| `detalhar` | Tudo de um item: o que faz, quando usar, comando, link, combina com | `id` | item completo |
| `listar_kits` e `abrir_kit` | Os kits prontos e os itens de cada um, em ordem | `id?` | kit |
| `recomendar` | Recebe a descrição do projeto e devolve os itens que servem, com o motivo | `projeto`, `ja_tenho?` | lista ordenada e `perguntas_pendentes` |

Todas só leem. Nenhuma pede login nem guarda dado da pessoa. Quando `buscar` ou `recomendar` não acha nada, a resposta traz o link da comunidade para a pessoa sugerir o item.

### 5.3 Comunidade e e-mail da semana

- **application:** um único comando, `inscrever-email`.
- **Porta e infrastructure:** a porta é `ListaDeEmail`. A implementação `ListaResend` manda o e-mail para a Audience do Resend com confirmação por e-mail.
- **O que guarda:** só o e-mail e a data do aceite (LGPD). A resposta é igual para e-mail novo ou repetido. Há limite contra robô.
- **Regra:** não conhece o catálogo nem o MCP.

### 5.4 Rotas (todas no contrato)

| Rota | Para quê |
|---|---|
| `GET /v1/categorias` | As 9 categorias, com a contagem |
| `GET /v1/itens?busca=&tipo=&custo=&usamos=&categoria=` | Busca e filtros (paginada, no máximo 100) |
| `GET /v1/itens/{id}` | Um item, com "combina com" e "está nos kits" |
| `GET /v1/kits` e `GET /v1/kits/{id}` | Os kits |
| `POST /v1/recomendar` | A recomendação (usada pelo MCP e pelo bloco "Claude escolhe") |
| `GET /v1/site` | Configuração pública (link da comunidade) |
| `POST /v1/inscricoes` | E-mail da semana |
| `/mcp` | Conector MCP |
| `GET /llms.txt`, `GET /catalogo.json` | O catálogo para a IA ler |
| `GET /health` | Saúde |

O Prospector fecha tudo atrás de login. Aqui é o oposto: **tudo é público e só de leitura**, menos `/v1/inscricoes`. Por isso o limite de chamadas vale em todas as rotas, não só nas caras.

---

## 6. A web

- Next.js 16 com App Router. Server Components leem a API pelo cliente gerado (`openapi-fetch`).
- As páginas ficam guardadas por 5 minutos. São rápidas, boas para o Google, e um item novo aparece sem republicar a web.
- As telas usam shadcn + Tailwind v4 com os tokens da marca do site da Diglion ([DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md)). Os tokens da intranet do Prospector não entram aqui.
- Os textos ficam centralizados em `lib/copy/`.
- A busca na tela é uma janela `cmdk` sobre a lista completa, que a API devolve uma vez.
- O Meu kit fica no navegador, sem conta (KIT-01).
- O formulário de e-mail chama uma Server Action, que chama `POST /v1/inscricoes`.
- A web nunca lê `conteudo/` direto; uma regra do eslint confere.

---

## 7. Como fica um item

Um arquivo por item em `conteudo/itens/impeccable.md`:

```markdown
---
nome: Impeccable
tipo: skill            # skill · repositorio · mcp · site · ferramenta
categorias: [design, seguranca]
custo: gratis          # gratis · freemium · pago
link: https://github.com/pbakaus/impeccable
instalar: npx skills add pbakaus/impeccable
usamos: true
combina: [taste-skill, web-design-guidelines]
apelidos: [design, revisão, cara de ia, auditoria]
conferido_em: 2026-11-14
---
O que faz: Comandos de design (polish, critique, audit) e um detector de "cara de IA" com 62 regras que roda sem gastar token.

Quando usar: Em toda tela antes de entregar; dá para pôr no CI.
```

O domínio confere cada item ao subir a API:

- nome, tipo e custo válidos;
- pelo menos uma categoria que exista;
- link `https`. Sem ele, o item fica marcado "link em conferência" e **não aparece**;
- "combina com" apontando para itens que existem;
- `conferido_em` com no máximo 90 dias. Item vencido não derruba a API: entra numa lista de aviso para o agente mensal.

---

## 8. Como o `recomendar` decide (sem IA no servidor)

1. Separa as palavras da descrição do projeto e compara com os apelidos de cada item e com uma lista de **sinais por kit**. Por exemplo, "landing", "site" ou "página" apontam para o kit Vou criar um site; "reels", "vídeo" ou "post" apontam para o kit Conteúdo.
2. Junta os itens dos kits encontrados com os que bateram direto, tira o que a pessoa disse que já tem e ordena pelo peso.
3. Escreve o motivo de cada item a partir do "quando usar" e do kit que o trouxe.
4. Se a descrição não diz o tipo de projeto, a linguagem ou se é conteúdo ou código, devolve `perguntas_pendentes` (MCP-05). O Claude faz as perguntas e chama de novo.

É simples de propósito: o Claude da pessoa é a parte inteligente, e o servidor só devolve uma lista curta e boa. Essa regra toda mora no **domain** do catálogo e é testada sem rede nem arquivo.

**Prompt pronto (para quem não instala o conector):**

```text
Use o catálogo da Diglion em https://skills.diglion.com.br/llms.txt
(lista completa em /catalogo.json). Antes de recomendar, me pergunte:
o que eu vou construir, em que linguagem e o que eu já tenho instalado.
Depois me diga as skills, repositórios e conectores que servem, por que
cada um, e os comandos para instalar. Não recomende nada fora do catálogo.
```

**Comando do conector:** `claude mcp add --transport http diglion-skills https://skills.diglion.com.br/mcp`. No Claude Desktop e no claude.ai, o mesmo endereço entra em Configurações, Conectores, Adicionar conector personalizado.

---

## 9. Quando algo dá errado

Os erros saem em `problem+json`, com um código fixo, como no Prospector. Todo erro de rota está no contrato e tem um teste que o produz.

| Situação | O que o sistema faz | O que a pessoa vê |
|---|---|---|
| Arquivo de item incompleto | A API não sobe e diz qual arquivo e o que falta | Nada: a versão antiga continua no ar |
| Link do item quebrou (o agente mensal achou) | Abre um pedido de alteração com o item marcado | O item continua até a Diglion aprovar a saída |
| Busca sem resultado | Sugere categorias e termos parecidos | "Nada para X. Tente: vídeo, site, segurança" |
| Item ou kit que não existe | `404` com os ids parecidos | Página "não achei", com a busca |
| API fora do ar | A web mostra a última versão guardada, enquanto houver | Funciona, ou "voltamos em instantes" |
| Navegador bloqueia guardar o Meu kit | Funciona na hora, só não lembra depois | O kit some ao fechar a aba |
| E-mail inválido ou já na lista | Não duplica e responde igual nos dois casos | "Confirme no e-mail que mandamos" |
| Resend fora do ar | Não guarda nada e pede para tentar depois | "Não deu agora, tente em alguns minutos" |
| Excesso de chamadas | `429` com o tempo de espera | O Claude avisa e tenta de novo |

---

## 10. Decisões técnicas

| Decisão | Escolha | Por quê |
|---|---|---|
| Stack | A do Prospector: Next 16 + Fastify 5 + OpenAPI, em TypeScript | Um padrão só na casa, com regras já testadas |
| Nest ou Fastify | Fastify | É o que o Prospector usa; com o Nest seria preciso adaptar as regras e o harness |
| Camadas | domain / application / infrastructure / http por módulo, CQRS com `defineUseCase` | Mesma constituição da API do Prospector |
| Controle por specs | `.specs/` e harness no repositório do produto | Como no Prospector. É produto da Diglion, não de cliente |
| Banco de dados | **Nenhum** (o Prospector usa Postgres, Kysely e pg-boss) | O catálogo é pequeno, só de leitura, e muda por pedido de alteração revisável. Os e-mails ficam no Resend. A porta `FonteDoCatalogo` permite trocar por Postgres sem mexer no domínio |
| Worker e fila | Nenhum | Nada demora: busca e recomendação respondem em milissegundos |
| Login | Nenhum | A comunidade e o e-mail ficam no lugar |
| IA no servidor | Não | Custo zero por consulta, e nenhum dado da pessoa passa por modelo nosso |
| Onde fica o MCP | Na API, não na web | A web não tem regra; o MCP é só mais uma borda do catálogo |
| Comentários e sugestões | No grupo do WhatsApp, não no site | Zero moderação dentro do site |

---

## 11. Qualidade

Os mesmos tipos de teste do Prospector; só o Testcontainers fica de fora, porque não há banco. Detalhes e comandos em [TESTING.md](../codebase/TESTING.md).

- **Unitário (Vitest):** domínio e casos de uso, com portas falsas. Cobre a conferência dos itens, a busca com e sem acento e a recomendação com 10 descrições de projeto e o resultado esperado.
- **Integração (Vitest + `fastify.inject`):** as rotas de verdade, a fonte em arquivos, o conector MCP chamado por um cliente MCP de teste e a inscrição com o Resend simulado.
- **Conformidade com o contrato:** as rotas registradas são as mesmas do contrato, e as respostas validam contra ele.
- **Arquitetura:** `dependency-cruiser` nas camadas e nos módulos da API. A web não importa a API nem lê `conteudo/`.
- **Ponta a ponta (Playwright):** as telas rodam contra uma API simulada a partir do contrato (Prism). As jornadas finais rodam contra a pilha inteira em Docker.
- **Harness:** `npm run harness:check` no `verify`, para nenhuma tarefa ficar sem requisito.
- **Sensores locais:** Impeccable nas telas, Knip, Semgrep e gitleaks (quando instalados), no `npm run verify`. O GitHub Actions roda o `verify` e as jornadas em cada pull request e push em `main` (AD-025); o Dependabot fica para depois.
- **Teste de verdade:** antes do lançamento, ligar o conector num Claude Code limpo e pedir "vou fazer um site para uma clínica".

---

## 12. O que ainda não se sabe (conferir na execução)

- **SDK MCP no Fastify.** Não está confirmado se o transporte HTTP do SDK MCP em TypeScript se pluga numa rota do Fastify só com as requisições cruas do Node. Conferir na documentação oficial, na T24.
- **Proxy e DNS.** O endereço público manda `/mcp`, `/llms.txt`, `/catalogo.json` e `/v1` para a API, e o resto para a web. Falta confirmar qual proxy a VPS Oracle já usa (Caddy ou nginx) e criar a entrada de DNS de `skills` (P2).
- **Resend.** Não está confirmado se o plano da Diglion inclui listas de contatos (Audiences) nem quantos contatos cabem (T27).
- **Licença das fontes.** Decidido em 21/12 pelo dono do produto: a Alfabet fica no repositório, com a Diglion afirmando ter a licença de uso. A Chivo Mono é OFL. Como o repositório é aberto, `MARCA.md` e `apps/web/app/fonts/LEIAME.md` avisam que a Alfabet não é MIT e não pode ser redistribuída em forks.
