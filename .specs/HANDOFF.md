# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa)

## Pronto
T1 a T13 e T15 a T26 (features 02, 03 e 04 fechadas). API com `/v1`, `/llms.txt`, `/catalogo.json` e `POST /mcp` (SDK 2.6.0, seis ferramentas, AD-021); web completa (início, categoria, item, kits, Meu kit, Conectar, busca, prévia de compartilhamento, sitemap).

## Próxima tarefa
`npm run harness:next` leva à T27 (feature 05-comunidade): inscrição por e-mail com o Resend. Ler a documentação oficial do Resend antes de codar e citar a versão no STATE.md; no teste o Resend é sempre simulado; uma revisão de segurança só de leitura. Sem a lista e a chave (P4), marcar `blocked` e seguir; a T28 esconde o botão da comunidade sem o link (P3).

## Bloqueios do dono
- T14 `blocked`: rodar os 21 `npx skills add` numa máquina limpa; link certo do Mermaid; abrir manychat.com à mão (recusa robô).
- P5 Founder Pack (T14), P4 Resend (T27), P3 grupo da comunidade (botão, T28), P2 DNS e proxy (T31).

## Decisões e convenções
- Caso de uso = fábrica que recebe as portas e devolve `UseCase`; ligação em `application/casos-do-catalogo.ts`. Rota nova sai de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` (só falta `inscreverEmail`).
- Conector: ferramentas em `modules/mcp/application/ferramentas/`, `executarFerramenta` converte erros; testes com cliente MCP real em `conector-mcp.int.test.ts` e `ferramentas-do-conector.int.test.ts`; limite `MCP_RATE_LIMIT_MAX`, por IP (conferir `TRUST_PROXY` na T31).
- Web: textos em `lib/copy/`, dados em `lib/http/catalogo.ts`, `SITE_URL` e `API_BASE_URL` no `.env.example`; busca e Meu kit usam `/api/busca` e `/api/itens` (AD-020).
- E2E da web (~1,5 min, compila a web): `E2E_REUTILIZAR=1` com API na 4010 e web na 3100 acelera; fixtures em `apps/web/e2e/fixtures/catalogo`.
- `CONTEUDO_DIR` aponta para `conteudo/` e a fonte `Alfabet-Bold.otf` entra no `standalone`: a imagem da T31 precisa levar os dois.
- A seção `#comunidade` da página inicial espera o botão da T28.
