# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa)

## Pronto
T1 a T13 e T15 a T22: base, contrato, web com a marca, regras de camada e esteira local (`npm run verify`); da 02-catalogo, domínio, fonte em arquivos, `conteudo/` (73 itens, 9 categorias, 5 kits), busca, recomendação, sete rotas `/v1`, `/llms.txt` (3.875 palavras) e `/catalogo.json`. 133 unitários e 85 de integração. As rotas mostram 71 dos 73 itens (Founder Pack e Mermaid sem link).

## Próxima tarefa
T22 pronta (`/conectar`; textos exatos do conector e do prompt em `lib/copy/prompts.ts`). T21 pronta (`/meu-kit`, `GuardarBotao` em item e listas, `/api/itens?ids=`). T20 pronta (janela `cmdk` em `components/busca`, montada no layout; busca pelo `/api/busca` da própria web, que chama a API; cmdk 1.1.1). T19 pronta (`/kits`, `/kits/[id]`; Meu kit em `lib/meu-kit/` (armazenamento, `useMeuKit`, chave `skills:meu-kit`, funciona sem localStorage) e `comandosDeInstalacao`, que a T21 reusa). T18 pronta (`/itens/[id]`, `CopiarBotao` reaproveitável; página inexistente volta 200 com `noindex` por causa do `loading.tsx`). T17 pronta (`/categorias/[id]`; filtros por URL, `components/item/linha-de-item.tsx` tem o espaço `acao` para o botão do Meu kit). T16 pronta (início, `not-found`, `loading`, `error`; dados em `lib/http/catalogo.ts`, páginas `force-dynamic` com cache de 5 min no `fetch`; a casa da comunidade é a seção `#comunidade`, falta o botão na T28). `npm run harness:next` leva à T16. T14 fica `blocked`. O teste ponta a ponta leva ~1,5 min (compila a web); `E2E_REUTILIZAR=1` com API na 4010 e web na 3100 acelera a iteração. Menu: `/#categorias`, `/kits`, `/conectar`, `/#comunidade`, `/meu-kit`; o botão Buscar dispara `abrirBusca()` (a T20 escuta).

## Bloqueios do dono
- T14: rodar os 21 `npx skills add` numa máquina limpa (os repositórios existem); passar o link certo do Mermaid (o antigo dá 404 e o item volta às rotas ao receber `link:`); abrir manychat.com à mão (recusa robô).
- P5 Founder Pack (T14), P4 Resend (T27), P3 grupo da comunidade (botão, T28), P2 DNS e proxy (T31).

## Decisões e convenções
- Caso de uso = fábrica que recebe as portas e devolve `UseCase`; ligação em `application/casos-do-catalogo.ts`.
- Rota nova: sair de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` e validar respostas e erros.
- Os 10 casos de recomendação estão em `apps/api/test/support/casos-de-recomendacao.ts` (a T24 os passa pelo conector); as perguntas dependem dos ids de kit `sistema`, `conteudo` e `site`.
- `CONTEUDO_DIR` aponta para `conteudo/`; a imagem da T31 precisa levar a pasta.
- Variável nova entra em `shared/config.ts` e `.env.example`.
