# State

**Last Updated:** 2026-12-20
**Current Work:** 26 tarefas prontas; falta a T14 (conferência manual), a T30 (jornadas), a T31 (publicar, fase do deploy com o Gabriel) e a T32 (aceite do dono). O e-mail da semana (T27, T29) saiu do lançamento (AD-022). Retomada: ver `.specs/HANDOFF.md`.

---

## Pré-requisitos da Diglion (P1 a P5)

Nenhum é tarefa de código. Cada um bloqueia só a tarefa indicada.

| # | O quê | Quem | Bloqueia | Situação |
|---|---|---|---|---|
| P1 | Criar o repositório no GitHub (privado até o lançamento) | Dono do produto | T1 | Resolvido: `DiglionIT/diglion-site-skills` existe (o desenho previa `diglion-skills`; o nome ficou como foi criado) |
| P2 | Entrada de DNS `skills.diglion.com.br` para a VPS Oracle e dizer qual proxy ela usa | Responsável pela infraestrutura | T31 | Pendente |
| P3 | Link do grupo da Comunidade Diglion (ver Q-08) | Dono do produto | Só o botão; sem link ele some (T28) | Pendente |
| P4 | Lista ("Audience") no Resend da Diglion e a chave de envio no cofre do servidor | Dono do produto ou infraestrutura | T27 (adiada para a versão 2, AD-022) | Adiado |
| P5 | Repositório do Founder Pack: achar o oficial ou tirar o item do lançamento (Q-07) | Dono do produto | T14 | Resolvido em 2026-12-20: fora do lançamento (AD-023) |

**Extra (não numerado no plano):** levar para o repositório, ou indicar onde estão, o material de origem usado nas tarefas T4 e T9: fontes Alfabet e Chivo Mono, logo e símbolo (T4) e os dados do protótipo aprovado (`dados.js`, com os 73 itens, 9 categorias e 5 kits; T9). Bloqueia T4 e T9.

---

## Open Questions

| ID | Pergunta | Default adotado até a resposta | Afeta |
|---|---|---|---|
| Q-07 | Os links e comandos que faltam conferir: o repositório do Founder Pack (licença MIT, repositório oficial não achado) e cada comando `npx skills add` | Nenhum item vai ao ar sem link e comando testados (CAT-05); o que falhar sai do lançamento | T14 |
| Q-08 | Link e formato da comunidade | Sugestão: uma "Comunidade" do WhatsApp com um grupo de avisos (só a Diglion posta a skill da semana) e um grupo de conversa. O site usa um link só (COM-06) | T28 |
| Q-09 | Quem modera o grupo | Sugestão: alguém da casa responde dúvidas uma vez por dia; regras fixadas (sem spam, sem venda) | Fora do código |
| Q-10 | Licença de uso web da Alfabet e da Chivo Mono | Decidido em 21/12: a Alfabet fica, e o dono afirma ter a licença; aviso de que não é MIT em MARCA.md e em app/fonts/LEIAME.md | T4 |
| Q-11 | O plano do Resend da Diglion inclui listas de contatos? Quantos contatos cabem? | Em aberto: a documentação agora fala em Segments, não define o limite do plano nem o e-mail repetido, e não tem confirmação por e-mail nativa; precisa da conta (P4) | T27 |
| Q-12 | O transporte HTTP do SDK do MCP em TypeScript se pluga numa rota do Fastify só com as requisições cruas do Node? | Respondida na T24: sim, pelo `createMcpHandler` do SDK 2.x, sem as requisições cruas (AD-021) | T24 |
| Q-13 | Qual proxy a VPS Oracle usa (Caddy ou nginx)? | Resolvido junto com P2 | T31 |

---

## Recent Decisions

### AD-001: Nome e endereço (2026-12-18)

**Decision:** "Diglion Skills", em `skills.diglion.com.br`. **Reason:** diz o que é, carrega a marca e fica debaixo do domínio da casa, o que reforça a vitrine. Dá para trocar o nome antes do lançamento.

### AD-002: Stack do Prospector, com Fastify no lugar de Nest (2026-12-19)

**Decision:** Next 16 + Fastify 5 + contrato OpenAPI, em TypeScript, camadas `domain / application / infrastructure / http`, specs e harness dentro do repositório. Substitui a v1 (só Next.js). **Reason:** um padrão só na casa, com regras já testadas. O pedido citava "Next e Nest", mas o Prospector usa Fastify; com o Nest seria preciso adaptar as regras de camada e o harness.

### AD-003: Site aberto, sem login (2026-12-18)

**Decision:** nenhum login. No lugar, grupo da Comunidade no WhatsApp e e-mail semanal, os dois opcionais. **Reason:** o valor é achar rápido; login só quando houver o que salvar entre aparelhos ou kit de time (KIT-04).

### AD-004: Sem banco, sem worker, sem fila (2026-12-19)

**Decision:** cada item do catálogo é um arquivo `.md` em `conteudo/itens/`; o catálogo é lido, conferido ao subir e mantido em memória; os e-mails ficam no Resend. A porta `FonteDoCatalogo` permite trocar por Postgres depois. **Reason:** o catálogo é pequeno, só de leitura, e muda por pedido de alteração revisável; nada demora, então não há o que enfileirar.

### AD-005: Item reprovado não entra (2026-12-18)

**Decision:** o que reprovamos na conferência não entra na primeira versão. **Reason:** catálogo de "o melhor" perde força se mostrar o que não presta. Uma página "o que não recomendamos e por quê" pode virar conteúdo depois.

### AD-006: Só português do Brasil (2026-12-18)

**Decision:** sem versão em outra língua na primeira versão; textos em `lib/copy/`. **Reason:** o público vem do Instagram brasileiro e conteúdo de skills em português é raro.

### AD-007: Curadoria recorrente por agente (2026-12-18)

**Decision:** um agente confere todo mês link, licença e preço e abre um pedido de alteração com o que mudou; a Diglion aprova. É o CAT-07, fica para depois do lançamento. **Reason:** mesmo método da coleção original, sem trabalho manual repetido.

### AD-008: Conversa no grupo, não no site (2026-12-18)

**Decision:** comentários, sugestões e dúvidas ficam no grupo do WhatsApp. O COM-05 ("Sugira na comunidade") substitui o formulário próprio do CAT-08, que só volta se o grupo não der conta. **Reason:** zero moderação dentro do site.

### AD-009: Códigos BAS e LAN (2026-12-19)

**Decision:** as tarefas de base (T1, T2, T3, T5, T6) e de entrega (T30, T31, T32) ganham requisitos técnicos com código próprio (BAS-01 a BAS-06 na `01-base`; LAN-01 a LAN-03 na `06-lancamento`), tirados das regras do desenho. Não acrescentam comportamento ao produto. **Reason:** o harness exige que toda tarefa aponte para um requisito existente.

### AD-010: Status de tarefa e dependência entre features (2026-12-19)

**Decision:** o campo `Status` usa os valores do harness do Prospector (`pending`, `in-progress`, `done`, `blocked`). A numeração das tarefas é global (T1 a T32), e uma tarefa pode citar requisito e dependência de outra feature; por isso o harness da T1 (`scripts/harness.mjs`, AD-012) resolve os dois contra todas as features, e não só contra a própria. **Reason:** o Prospector numera as tarefas por feature e as specs são isoladas; aqui o plano já nasceu global.

### AD-013: Sem GitHub Actions por ora (2026-12-19, substituída pela AD-025)

**Decision:** a esteira de qualidade roda no computador: `npm run verify` e os hooks do git (`pre-commit` rápido, `pre-push` completo). Não há `.github/workflows` nem Dependabot até nova decisão do dono; no deploy (T31) as conferências rodam à mão antes de publicar. **Reason:** pedido do dono do produto. Quando entrar, o `verify` vira o passo único da Action.

### AD-012: Harness enxuto (2026-12-19)

**Decision:** o controle por specs usa um único `scripts/harness.mjs` (`next` e `check`), sem `PROGRESS.md`, sem `DECISIONS.md`, sem agentes de revisão por tarefa (exceto uma revisão de segurança nas T6, T24 e T27) e sem subagentes por padrão. `harness:next` imprime só a próxima tarefa, e a meta é cerca de 100 mil tokens por tarefa. Substitui o harness completo do Prospector. **Reason:** pedido do dono do produto: gastar poucos tokens.

### AD-011: Recomendação sem IA no servidor (2026-12-19)

**Decision:** `recomendar` é busca por palavras e apelidos mais regras dos kits, no `domain` do catálogo, e devolve `perguntas_pendentes` quando a descrição é vaga. **Reason:** custo zero por consulta, nenhum dado da pessoa passa por modelo nosso, e o Claude da pessoa é a parte inteligente.

---

## Deferred Ideas

- Página por perfil de quem ensinou (o vídeo de onde veio a dica), com crédito ao criador.
- Página "o que não recomendamos e por quê" (conteúdo para redes sociais).
- Selo "Usamos na Diglion" com link para o caso.
- CAT-07, CAT-08, KIT-03, KIT-04, MCP-06 e NEWS-03 (ver ROADMAP).

## Blockers

Nenhum bloqueio ativo. Tudo o que depende do Gabriel (P2, DNS e proxy) fica para a fase do deploy. P2 a P5 e o material de origem (extra) só bloqueiam as tarefas indicadas.

### AD-014: Forma do JSON da API (2026-12-19)

**Decision:** campos em `snake_case` (`o_que_faz`, `quando_usar`, `conferido_em`, `por_pagina`, `ja_tenho`, `perguntas_pendentes`, `comunidade_url`); 404 de item e kit traz `parecidos` (ids); inscrição responde `202` com `status: confirmar_no_email`. **Reason:** mesma grafia dos arquivos de conteúdo e das entradas do MCP, sem tradução entre as pontas.

### AD-015: Cor de erro e página de marca (2026-12-19)

**Decision:** o token `destructive` (`#F97066` no escuro, `#B42318` no claro) foi acrescentado à paleta só para estados de erro, sempre com texto ou ícone; `/marca` mostra cores, fontes e logo nos dois temas e responde 404 em produção. **Reason:** a paleta aprovada não tem cor de erro, e a página de conferência não deve ir ao ar.

### AD-016: Conteúdo inicial e datas (2026-12-19)

**Decision:** os 73 itens vieram do protótipo aprovado; `conferido_em` de todos é `2026-11-14` (data nominal: as fichas são de nov/2026) até a conferência da T14; os sinais dos 5 kits em `conteudo/kits.md` foram escritos aqui (o protótipo não os tinha) e a T11 pode ajustá-los; `founder-pack` está sem link, portanto em conferência e fora das rotas (P5). **Reason:** o catálogo precisa subir completo sem inventar link nem data de conferência real.

### AD-017: Recomendação por regra, ligada aos ids dos kits (2026-12-19)

**Decision:** `recomendar` casa palavras do projeto com os `sinais` de cada kit (igual ou começo da palavra) e com nome e apelidos dos itens; item específico (fora dos sinais) vem primeiro, depois o kit na ordem de uso, no máximo 12. As perguntas usam os ids de kit `sistema`, `conteudo` e `site`. **Reason:** sem IA no servidor e com resultado previsível nos 10 casos de teste.

### AD-018: Contrato com schemas compostos (2026-12-19)

**Decision:** `ItemResumo`, `KitResumo`, `Item` e `Kit` usam `unevaluatedProperties: false` sobre `ItemCampos` e `KitCampos`, em vez de `additionalProperties: false` dentro de `allOf`. **Reason:** o `allOf` com `additionalProperties: false` rejeitava os campos do outro ramo e o teste de conformidade falhou na ficha do item; os campos a mais continuam recusados.

### AD-019: Telas testadas contra a API real com conteúdo de teste (2026-12-19)

**Decision:** o Playwright (`apps/web/playwright.config.ts`) sobe a API real com a pasta `apps/web/e2e/fixtures/catalogo` (20 itens, 9 categorias, 3 kits, comunidade de teste) e a web em produção (`next build` e `next start`), no Chrome instalado (`channel: 'chrome'`, sem baixar navegador); o Prism não é usado. **Reason:** a API já existe e devolve respostas que o teste de contrato valida; com o Prism os filtros, a busca e os erros não seriam exercitados. `E2E_REUTILIZAR=1` reaproveita servidores já no ar. O link do site e da Squad IA fica em `lib/config/links.ts` (os dois apontam para o site da Diglion até existir a página da Squad IA).

### AD-020: Busca e Meu kit pela própria web, imagem de prévia com a fonte da marca (2026-12-19)

**Decision:** a janela de busca e o Meu kit chamam `/api/busca` e `/api/itens` da web (route handlers que usam o cliente do contrato), em vez de baixar a lista completa no navegador; a busca é por pedido, com 120 ms de espera e cancelamento. O endereço público vem de `SITE_URL` (padrão `https://skills.diglion.com.br`). As imagens de prévia leem `app/fonts/Alfabet-Bold.otf` por `process.cwd()`; `next.config.ts` inclui o arquivo no `standalone`, e a T31 precisa conferir que a imagem de produção o carrega. **Reason:** o contrato já faz a busca no servidor (pesos, apelidos e sugestões), e duplicar isso no navegador divergiria.

### AD-021: Conector com o SDK oficial 2.x, sem estado (2026-12-19)

**Decision:** `@modelcontextprotocol/server` 2.6.0 (conferido em ts.sdk.modelcontextprotocol.io/v2, que é a linha estável; o pacote `@modelcontextprotocol/sdk` 1.x só recebe correções) e `@modelcontextprotocol/client` 2.6.0 só nos testes. `createMcpHandler` cria um `McpServer` novo a cada chamada, e a rota `POST /mcp` converte a requisição do Fastify em `Request` web e devolve a resposta do `handler.fetch`, então helmet, id de requisição e erros padrão continuam valendo. Sem sessão, sem login, limite próprio (`MCP_RATE_LIMIT_MAX`, 60 por minuto por endereço). O SDK não valida Host nem Origin: não há cookie nem credencial a roubar, e a rota só lê. **Reason:** o desenho de 1.x com `StreamableHTTPServerTransport` exigia `reply.hijack()` e perdia os cabeçalhos do Fastify. **Atenção:** o limite é por IP, então `TRUST_PROXY` precisa estar certo atrás do proxy (T31). Revisão de segurança da T24: entrada validada pelo SDK com zod, texto da pessoa fora dos logs, erros 5xx sem detalhe, corpo limitado a 64 KB.

### AD-022: Lançamento sem o e-mail da semana (2026-12-20)

**Decision:** a primeira versão sai só com o grupo do WhatsApp; T27 (inscrição) e T29 (formulário) e os requisitos NEWS-01 e NEWS-02 ficam adiados para a versão 2, e COM-01 passa a valer só com a opção do grupo. T30 passa a depender da T28 no lugar da T29. P4 (Resend) deixa de bloquear o lançamento. **Reason:** o Resend não tem confirmação por e-mail nativa; confirmar exigiria um e-mail e uma rota nossos com link assinado, e a pressa é publicar. **Rota:** `POST /v1/inscricoes` continua no contrato, marcada como "Versão 2" na descrição (`inscreverEmail` em `PENDENTES`); no lançamento ela responde 404.

### AD-023: Founder Pack fora do lançamento (2026-12-20)

**Decision:** o Founder Pack não entra na primeira versão (P5 resolvido). O arquivo `conteudo/itens/founder-pack.md` foi apagado e saiu do kit "ideia" e do `combina` do Roast Room; o catálogo passa a ter 72 itens (o Mermaid segue em conferência, sem link). **Reason:** o repositório oficial não foi achado e nenhum item vai ao ar sem link testado (CAT-05). 

### AD-024: Google Analytics com aceite (2026-12-22)

**Decision:** o lançamento sai com GA4. Ele só carrega depois do aceite, sem sinais de publicidade, com o identificador em `GA_MEASUREMENT_ID` (sem ele, nada aparece). A busca não envia o texto. **Reason:** o dono precisa saber se o site é usado; o aceite atende a LGPD, ao custo de não contar quem recusa ou ignora o aviso.

### AD-025: GitHub Actions nos pull requests (2026-12-22)

**Decision:** substitui a AD-013. `verify` (com gitleaks) e `jornadas` rodam em cada pull request e push em `main`, sem segredos e só com leitura. Hooks e `npm run verify` não mudam; sem deploy automático (publicar é manual, `deploy/publicar.sh`, e agente não publica). **Reason:** decisão do dono do repositório público.
