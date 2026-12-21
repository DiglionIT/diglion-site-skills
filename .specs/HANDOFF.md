# Handoff

**Atualizado:** 2026-12-20 · **Branch:** `develop`

## Pronto
T1 a T13, T15 a T26, T28 e T30 (27 de 30 tarefas ativas; T27 e T29 adiadas para a versão 2). `npm run verify` verde. A pilha inteira sobe em Docker e as jornadas passam (`npm run test:jornadas`: 5 caminhos × computador e celular × tema claro e escuro, fotos em `docs/lancamento/`). A T30 achou e corrigiu um defeito: o link "Comunidade" do menu não rolava até a seção ao vir de outra página (o `loading.tsx` esconde o conteúdo na carga; agora há `RolarParaAncora` na página inicial e os links com `#` são âncoras comuns).

## Decisões de 20/12
- AD-022: lançamento sem o e-mail da semana (T27 e T29 adiadas; P4 do Resend não bloqueia). `POST /v1/inscricoes` fica no contrato marcada "Versão 2" e responde 404.
- AD-023: Founder Pack apagado do catálogo e do kit "ideia"; o catálogo tem 72 itens.
- Tudo o que depende do Gabriel (P2, DNS e proxy) fica para a fase do deploy.

## Próxima tarefa
Nenhuma liberada: `harness:next` mostra T14 (blocked), T31 e T32. A T31 está **preparada** (imagens em `docker/`, `docker-compose.yml`, `deploy/publicar.sh`, exemplos de proxy e `deploy/LEIAME.md`), mas só roda com T14 e P2.

## Pendências do dono
- T14: numa máquina limpa (Node 22.20+), rodar `npm run conteudo:comandos` (21 comandos `npx skills add`, um por vez, em pasta temporária) e devolver `docs/lancamento/comandos.md`; link certo do Mermaid; abrir manychat.com à mão (recusa robô). O item que falhar sai do lançamento.
- P3: link do grupo do WhatsApp em `conteudo/site.md` (`comunidade_url`); sem ele o botão some.
- P2: DNS e proxy com o Gabriel; depois `sh deploy/publicar.sh` na VPS e o teste do conector num Claude limpo (T32, aceite do dono).

## Decisões e convenções
- Caso de uso = fábrica que recebe as portas e devolve `UseCase`; ligação em `application/casos-do-catalogo.ts`. Rota nova sai de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` (só falta `inscreverEmail`, versão 2).
- Conector: ferramentas em `modules/mcp/application/ferramentas/`; testes com cliente MCP real em `conector-mcp.int.test.ts` e `ferramentas-do-conector.int.test.ts`; limite `MCP_RATE_LIMIT_MAX`, por IP (conferir `TRUST_PROXY` atrás do proxy).
- Web: textos em `lib/copy/`, dados em `lib/http/catalogo.ts`, `SITE_URL` e `API_BASE_URL` no `.env.example`; busca e Meu kit usam `/api/busca` e `/api/itens` (AD-020). Link com `#` usa `LinkComAncora` (âncora comum).
- E2E da web (~1 min): `E2E_REUTILIZAR=1` com API na 4010 e web na 3100 acelera; fixtures em `apps/web/e2e/fixtures/catalogo`. As jornadas (`jornadas.spec.ts`) rodam só pelo `test:jornadas`, que sobe `docker-compose.yml` (portas 4200 e 3200) com uma cópia do `conteudo/` com um link de grupo de teste.
- A imagem da API leva `conteudo/` e a da web leva a fonte `Alfabet-Bold.otf` (conferido pelas imagens de prévia nas jornadas).
