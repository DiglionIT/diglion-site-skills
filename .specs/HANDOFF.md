# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa)

## Pronto
T1 a T13 e T15 a T23 (feature 03-site fechada, requisitos Verified). API com 7 rotas `/v1`, `/llms.txt`, `/catalogo.json` (71 dos 73 itens visíveis); web com início, categoria, item, kits, Meu kit, Conectar, busca `cmdk`, prévia de compartilhamento, sitemap e robots.

## Próxima tarefa
`npm run harness:next` leva à T24 (conector MCP): ler a documentação oficial do SDK MCP antes de codar e citar a versão no STATE.md; passar os 10 casos de `apps/api/test/support/casos-de-recomendacao.ts` pelo conector; uma revisão de segurança só de leitura.

## Bloqueios do dono
- T14 `blocked`: rodar os 21 `npx skills add` numa máquina limpa; link certo do Mermaid; abrir manychat.com à mão (recusa robô).
- P5 Founder Pack (T14), P4 Resend (T27), P3 grupo da comunidade (botão, T28), P2 DNS e proxy (T31).

## Decisões e convenções
- Caso de uso = fábrica que recebe as portas e devolve `UseCase`; ligação em `application/casos-do-catalogo.ts`. Rota nova sai de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts`.
- Web: textos em `lib/copy/`, dados em `lib/http/catalogo.ts`, `SITE_URL` e `API_BASE_URL` no `.env.example`; busca e Meu kit usam `/api/busca` e `/api/itens` (AD-020).
- E2E (~1,5 min, compila a web): `E2E_REUTILIZAR=1` com API na 4010 e web na 3100 acelera; fixtures em `apps/web/e2e/fixtures/catalogo`.
- `CONTEUDO_DIR` aponta para `conteudo/` e a fonte `Alfabet-Bold.otf` entra no `standalone`: a imagem da T31 precisa levar os dois.
- A seção `#comunidade` da página inicial espera o botão da T28.
