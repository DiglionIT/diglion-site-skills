# Diglion Skills

**Visão:** Site aberto da Diglion que organiza, por tarefa, as melhores skills, repositórios, conectores (MCP) e sites para usar com o Claude. A pessoa diz o que vai fazer e leva o que instalar, explicado em linguagem simples, com o link e o comando. Um conector MCP deixa o próprio Claude consultar o catálogo e recomendar.
**Para:** Quem usa ou quer começar a usar o Claude (Code, Desktop, claude.ai); a maior parte do público chega pelo Instagram, em celular. É também a vitrine da Diglion para a Squad IA e o Autopilot.
**Resolve:** Posts de "10 skills que você precisa" que a pessoa salva e nunca abre; ninguém junta as dicas por **tarefa**; não dá para saber se a skill presta, se é paga, se está parada ou se é segura.

**Nome:** Diglion Skills · **Endereço:** `skills.diglion.com.br` · **Língua:** só português do Brasil na primeira versão.

## Goals

- **Curadoria, não lista:** só entra item conferido (link aberto, licença lida, atividade recente, preço com data). O que reprovamos não entra.
- **Achar rápido:** da página inicial ao item em poucos cliques ou em uma busca instantânea, no computador e no celular.
- **Pronto para usar:** cada item traz o que faz em uma frase, quando usar, o custo, o link e, quando é skill, o comando de instalação com botão Copiar.
- **Conectável ao Claude:** `/llms.txt`, `/catalogo.json` e um conector MCP remoto, só de leitura e sem login, para o Claude recomendar o que serve ao projeto da pessoa.
- **Comunidade sem travar o uso:** grupo da Comunidade Diglion no WhatsApp e e-mail das 3 skills da semana, ambos opcionais.
- **Catálogo de saída:** 72 itens, 9 categorias e 5 kits prontos, todos com link e comando testados antes do lançamento.

## Os quatro caminhos do usuário

1. **"Vou fazer X":** clica na categoria (ex.: Produzir conteúdo), vê os itens ordenados pelos que a Diglion mais recomenda, filtra por tipo (skill, repositório, site, MCP) e custo e abre o item.
2. **"Já sei o nome":** digita na busca (atalho `/`); o resultado aparece enquanto digita, buscando no nome, na explicação, na categoria e nos apelidos.
3. **"Me dá o pacote":** abre um **kit** (ex.: "Vou criar um site"), vê os 5 ou 6 itens em ordem de uso e copia a instalação de todos.
4. **"Deixa o Claude escolher":** na página **Conectar ao Claude**, copia o comando do MCP ou o prompt pronto; no Claude, descreve o projeto; o Claude consulta o catálogo, faz perguntas e devolve a lista com o porquê.

**Caminho de volta (comunidade):** o site é aberto, sem login. Quem quiser continuar perto tem duas portas opcionais: o grupo do WhatsApp (dúvida na página do item, "Instalou? Mostre no grupo" no Meu kit, "Sugira na comunidade" na busca sem resultado) e o e-mail das 3 skills da semana, só com e-mail e sem senha. As dúvidas e sugestões do grupo viram itens e kits novos.

**O que a pessoa leva de cada item:** o que faz (uma frase), quando usar, tipo (Skill, Repositório, Conector MCP, Site ou Ferramenta), custo (Grátis, Tem plano grátis ou Pago), comando de instalação (quando é skill), link, selo "Usamos na Diglion" quando a casa usa de verdade e "combina com".

## Tech Stack

Mesma stack e mesmo jeito de trabalhar do Diglion Prospector, sem banco de dados. Detalhes: [TECH-STACK.md](./TECH-STACK.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · UI: [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md).

**Core:**

- Web: Next.js 16 (App Router, Server Components) + shadcn/ui + Tailwind v4, com a marca da Diglion; só mostra telas, sem regra
- API: Node.js 24 LTS + Fastify 5, camadas `domain / application / infrastructure / http` por módulo (`catalogo`, `mcp`, `comunidade`)
- Linguagem: TypeScript strict
- Contrato: OpenAPI 3.1 contract-first (`packages/contract`)
- Catálogo: um arquivo `.md` por item em `conteudo/`, lido e conferido ao subir a API
- E-mail da semana: Resend (Audience com confirmação por e-mail)
- Infra: Docker na VPS Oracle, ao lado do site da Diglion

## Scope

**v1 (MVP) inclui:**

- Catálogo com os 72 itens, 9 categorias por tarefa e 5 kits, com conferência dos dados ao subir
- Página inicial, página da categoria (filtros de tipo, custo e "Usamos na Diglion"), página do item, kits, busca instantânea e endereço próprio em cada página
- Meu kit sem login (fica no navegador), com "Instalar tudo" e prompt para o Claude
- Página Conectar ao Claude, `/llms.txt`, `/catalogo.json` e conector MCP com seis ferramentas (`listar_categorias`, `buscar`, `detalhar`, `listar_kits`, `abrir_kit`, `recomendar`)
- Comunidade no WhatsApp nos cinco lugares e cadastro do e-mail da semana
- Modo claro e escuro (escuro como padrão), funcionando bem no celular, identidade da Diglion

**Fica para depois (viram tarefas com o lançamento no ar):**

- CAT-07: revisão mensal por agente (link quebrado, repositório arquivado, preço mudado)
- CAT-08: formulário próprio de sugestão (só se o grupo não der conta)
- KIT-03 e KIT-04: link para compartilhar o kit e conta para salvar entre aparelhos
- MCP-06: contagem anônima do que é mais buscado pelo MCP
- NEWS-03: e-mail da semana montado por agente, aprovado antes de sair

Se algum deles precisar guardar dado, entra Postgres com Kysely atrás de uma porta nova, como no Prospector.

**Explicitamente fora do escopo (por enquanto):**

- Login, comentários e nota no site, ranking por voto: a conversa acontece no grupo do WhatsApp
- Hospedar ou espelhar as skills: o site sempre aponta para o repositório original
- Instalar a skill direto pelo site: fica no comando que a pessoa copia
- Item reprovado na conferência: não entra na primeira versão
- IA no servidor: a recomendação é busca por palavras, apelidos e regras dos kits
- Banco de dados, worker, fila e login

## Constraints

- **Técnico:** monólito modular (web + API), sem banco, sem fila e sem IA no servidor; tudo é público e só de leitura, menos `POST /v1/inscricoes`. O limite de chamadas vale em todas as rotas.
- **Dados da pessoa:** o site não guarda dado pessoal além do e-mail e da data do aceite (LGPD), que ficam no Resend; o MCP não guarda o texto da pessoa. Com aceite, o navegador envia ao Google Analytics as páginas vistas e as ações de uso, sem texto digitado (AD-024).
- **Conteúdo:** nenhum item vai ao ar sem link `https` e comando testados; item sem link fica marcado "link em conferência" e não aparece.
- **Marca:** identidade da Diglion e régua anti "cara de IA" em toda tela.
- **Metodologia:** spec-driven; nenhum código sem tarefa; uma tarefa entrega uma peça só e diz como conferir; um commit por tarefa.
