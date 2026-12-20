# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa)

## Pronto
T1 a T13, T15 a T26 e T28 (features 02, 03 e 04 fechadas; botão da comunidade nos cinco lugares). API com `/v1`, `/llms.txt`, `/catalogo.json` e `POST /mcp` (SDK 2.6.0, seis ferramentas, AD-021); web completa (início, categoria, item, kits, Meu kit, Conectar, busca, prévia de compartilhamento, sitemap).

## Próxima tarefa
Nenhuma liberada: `harness:next` diz que T14, T27 e T29 estão `blocked` e T30 a T32 esperam por elas (T30 depende da T29; T31 da T14 e de P2, e só prepara, nunca publica; T32 é o aceite manual do dono). Ao destravar: T27 (Resend), depois T29, T30, T14 (conferência manual), T31, T32.

## Bloqueios do dono
- T27 e T29 `blocked`: faltam a lista e a chave do Resend (P4) e a decisão de como confirmar o e-mail (o Resend não tem confirmação nativa; ver o motivo na tasks.md da 05). COM-01 fica Pending até o formulário.
- T14 `blocked`: rodar os 21 `npx skills add` numa máquina limpa; link certo do Mermaid; abrir manychat.com à mão (recusa robô).
- P5 Founder Pack (T14), P4 Resend (T27), P3 grupo da comunidade (botão, T28), P2 DNS e proxy (T31).

## Decisões e convenções
- Caso de uso = fábrica que recebe as portas e devolve `UseCase`; ligação em `application/casos-do-catalogo.ts`. Rota nova sai de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` (só falta `inscreverEmail`).
- Conector: ferramentas em `modules/mcp/application/ferramentas/`, `executarFerramenta` converte erros; testes com cliente MCP real em `conector-mcp.int.test.ts` e `ferramentas-do-conector.int.test.ts`; limite `MCP_RATE_LIMIT_MAX`, por IP (conferir `TRUST_PROXY` na T31).
- Web: textos em `lib/copy/`, dados em `lib/http/catalogo.ts`, `SITE_URL` e `API_BASE_URL` no `.env.example`; busca e Meu kit usam `/api/busca` e `/api/itens` (AD-020).
- E2E da web (~1,5 min, compila a web): `E2E_REUTILIZAR=1` com API na 4010 e web na 3100 acelera; fixtures em `apps/web/e2e/fixtures/catalogo`.
- `CONTEUDO_DIR` aponta para `conteudo/` e a fonte `Alfabet-Bold.otf` entra no `standalone`: a imagem da T31 precisa levar os dois.
- Comunidade: `lerLinkDaComunidade()` (nunca quebra a página), `BotaoComunidade` e `CaixaDaComunidade`; o e2e sobe uma segunda API/web (4011/3101) sem o link, com `e2e/fixtures/catalogo-sem-comunidade` (links simbólicos).
