# Handoff

**Atualizado:** 2026-12-19 · **Branch:** `develop` (push a cada tarefa)

## Pronto
T1 a T13: base, contrato, web com a marca, regras de camada e esteira local (`npm run verify`); da 02-catalogo, domínio, fonte em arquivos, `conteudo/` (73 itens, 9 categorias, 5 kits), busca, recomendação, sete rotas `/v1`, `/llms.txt` (3.875 palavras) e `/catalogo.json`. 133 unitários e 85 de integração. As rotas mostram 71 dos 73 itens (Founder Pack e Mermaid sem link).

## Próxima tarefa
`npm run harness:next` (T15 em diante, feature 03-site). T14 fica `blocked`.

## Bloqueios do dono
- T14: rodar os 21 `npx skills add` numa máquina limpa (os repositórios existem); passar o link certo do Mermaid (o antigo dá 404 e o item volta às rotas ao receber `link:`); abrir manychat.com à mão (recusa robô).
- P5 Founder Pack (T14), P4 Resend (T27), P3 grupo da comunidade (botão, T28), P2 DNS e proxy (T31).

## Decisões e convenções
- Caso de uso = fábrica que recebe as portas e devolve `UseCase`; ligação em `application/casos-do-catalogo.ts`.
- Rota nova: sair de `PENDENTES` para `IMPLEMENTADAS` em `apps/api/test/contrato.int.test.ts` e validar respostas e erros.
- Os 10 casos de recomendação estão em `apps/api/test/support/casos-de-recomendacao.ts` (a T24 os passa pelo conector); as perguntas dependem dos ids de kit `sistema`, `conteudo` e `site`.
- `CONTEUDO_DIR` aponta para `conteudo/`; a imagem da T31 precisa levar a pasta.
- Variável nova entra em `shared/config.ts` e `.env.example`.
