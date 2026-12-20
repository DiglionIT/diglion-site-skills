# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa) · **Repo:** `DiglionIT/diglion-site-skills`

## Pronto (T1 a T8)
Feature 01-base fechada (monorepo, API Fastify, contrato OpenAPI, web com a marca, regras de camada, `npm run verify` e hooks). Da 02-catalogo: T7 (domínio) e T8 (`FonteEmArquivos` lê `conteudo/` com gray-matter, a API não sobe com arquivo errado; `CONTEUDO_DIR` na config). 86 unitários e 51 de integração (4 `todo`).

## Próxima tarefa
`npm run harness:next`. A T9 precisa do `dados.js` do protótipo (fora do repo; copiar só o conteúdo, sem citar o caminho).

## Bloqueios do dono
P2 DNS e proxy (T31), P3 link do grupo (só o botão, T28), P4 Resend (T27), P5 Founder Pack (T14). Nenhum deles bloqueou até aqui.

## Decisões e convenções
- Harness ignora códigos P; tarefa que depende deles fica `blocked` no `tasks.md`. Requisito `Deferred` não exige tarefa.
- JSON da API em `snake_case`; formato dos arquivos de conteúdo: itens com front matter e corpo "O que faz:" e "Quando usar:"; `categorias.md` e `kits.md` com lista no front matter; `site.md` com `comunidade_url`.
- Ao implementar uma rota, mover de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` e validar as respostas.
- Variáveis novas vão em `shared/config.ts` e `.env.example` junto da tarefa que as usa.
