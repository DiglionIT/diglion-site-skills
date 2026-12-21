# Handoff

**Atualizado:** 2026-12-20 · **Branch:** `develop` (push a cada tarefa)

## Pronto
T1 a T13, T15 a T26 e T28 (features 02, 03 e 04 fechadas; botão da comunidade nos cinco lugares). API com `/v1`, `/llms.txt`, `/catalogo.json` e `POST /mcp` (SDK 2.6.0, seis ferramentas, AD-021); web completa (início, categoria, item, kits, Meu kit, Conectar, busca, prévia de compartilhamento, sitemap).

## Decisões de 20/12 (AD-022 e AD-023)
- AD-022: lançamento sem o e-mail da semana. T27 e T29 adiadas para a versão 2 (ficam em "Adiadas" na tasks.md da 05); T30 agora depende da T28. P4 (Resend) não bloqueia mais.
- AD-023: Founder Pack fora do lançamento (P5 resolvido). Arquivo apagado e retirado do kit "ideia"; o catálogo tem 72 itens.
- Tudo que depende do Gabriel (P2, DNS e proxy) fica para a fase do deploy.

## Próxima tarefa
T30 (jornadas de ponta a ponta com a pilha inteira, Docker, sem simulação); confira com `harness:next`. Depois T14 (conferência manual), T31 (só prepara a publicação; quem publica é o dono) e T32 (aceite do dono num Claude limpo).

## Pendências do dono
- T14: numa máquina limpa (Node 22.20+), rodar `npm run conteudo:comandos` (21 comandos `npx skills add`, um por vez, em pasta temporária) e devolver `docs/lancamento/comandos.md`; link certo do Mermaid; abrir manychat.com à mão (recusa robô).
- P3 link do grupo do WhatsApp (sem ele o botão some); P2 DNS e proxy (fase do deploy).
- `POST /v1/inscricoes` fica no contrato como "Versão 2" (responde 404 no lançamento).

## Decisões e convenções
- Caso de uso = fábrica que recebe as portas e devolve `UseCase`; ligação em `application/casos-do-catalogo.ts`. Rota nova sai de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` (só falta `inscreverEmail`, agora adiada).
- Conector: ferramentas em `modules/mcp/application/ferramentas/`, `executarFerramenta` converte erros; testes com cliente MCP real em `conector-mcp.int.test.ts` e `ferramentas-do-conector.int.test.ts`; limite `MCP_RATE_LIMIT_MAX`, por IP (conferir `TRUST_PROXY` na T31).
- Web: textos em `lib/copy/`, dados em `lib/http/catalogo.ts`, `SITE_URL` e `API_BASE_URL` no `.env.example`; busca e Meu kit usam `/api/busca` e `/api/itens` (AD-020).
- E2E da web (~1,5 min, compila a web): `E2E_REUTILIZAR=1` com API na 4010 e web na 3100 acelera; fixtures em `apps/web/e2e/fixtures/catalogo`.
- `CONTEUDO_DIR` aponta para `conteudo/` e a fonte `Alfabet-Bold.otf` entra no `standalone`: a imagem da T31 precisa levar os dois.
- Comunidade: `lerLinkDaComunidade()` (nunca quebra a página), `BotaoComunidade` e `CaixaDaComunidade`; o e2e sobe uma segunda API/web (4011/3101) sem o link, com `e2e/fixtures/catalogo-sem-comunidade` (links simbólicos).
