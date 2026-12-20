# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa) · **Repo:** `DiglionIT/diglion-site-skills`

## Pronto (T1 a T13)
Feature 01-base fechada (monorepo, API Fastify, contrato OpenAPI, web com a marca, regras de camada, `npm run verify` e hooks). Da 02-catalogo: T7 (domínio) e T8 (`FonteEmArquivos` lê `conteudo/` com gray-matter, a API não sobe com arquivo errado; `CONTEUDO_DIR` na config), T9 (`conteudo/` com 73 itens, 9 categorias, 5 kits e `site.md` sem link; `founder-pack` sem link fica em conferência). T10 (`domain/busca.ts` e caso de uso `criarBuscarItens({ fonte })`; `paraResumo` em `application/use-cases/itens/item-resumo.ts` serve às próximas rotas). Casos de uso entram como fábrica que recebe as portas e devolve `UseCase`. T11 (`domain/recomendacao.ts` e `criarRecomendar`; os 10 casos de exemplo estão em `apps/api/test/support/casos-de-recomendacao.ts` e a T24 deve passá-los pelo conector). A pergunta da linguagem depende do kit de id `sistema`, e as de conteúdo ou código dos kits `conteudo`, `sistema` e `site`; mudar esses ids em `conteudo/kits.md` exige ajustar `recomendacao.ts`. T12 (sete rotas em `modules/catalogo/http/rotas.ts`, casos de uso ligados em `application/casos-do-catalogo.ts` e em `app.ts`; erros 404 com `parecidos`; kit sem item visível some). Dependendo do ambiente, `CONTEUDO_DIR` aponta para `conteudo/` (a imagem da T31 precisa levar essa pasta). T13 (`/llms.txt` com 3.875 palavras e `/catalogo.json`, cache de 5 min; cada item aparece uma vez no texto, na categoria principal). Com `founder-pack` em conferência as rotas mostram 72 dos 73 itens. 133 unitários e 85 de integração (2 `todo`).

## Próxima tarefa
`npm run harness:next`. A T9 já copiou o conteúdo do protótipo. A T14 depende do P5.

## Bloqueios do dono
P2 DNS e proxy (T31), P3 link do grupo (só o botão, T28), P4 Resend (T27), P5 Founder Pack (T14). Nenhum deles bloqueou até aqui.

## Decisões e convenções
- Harness ignora códigos P; tarefa que depende deles fica `blocked` no `tasks.md`. Requisito `Deferred` não exige tarefa.
- JSON da API em `snake_case`; formato dos arquivos de conteúdo: itens com front matter e corpo "O que faz:" e "Quando usar:"; `categorias.md` e `kits.md` com lista no front matter; `site.md` com `comunidade_url`.
- Ao implementar uma rota, mover de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` e validar as respostas.
- Variáveis novas vão em `shared/config.ts` e `.env.example` junto da tarefa que as usa.
