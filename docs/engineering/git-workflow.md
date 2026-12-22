# Fluxo de git

## Branches
- `main`: o que está publicado. Só o dono do produto faz merge nela; push direto é bloqueado.
- `develop`: onde o trabalho acontece. Cada tarefa fechada é um commit seguido de `git push`.
- Sem force push, sem `--no-verify`, sem `--amend` em commit já enviado.

## Commits
Conventional Commits, no imperativo, minúsculo, sem ponto final, com até 72 caracteres na primeira linha:

```
<tipo>(<escopo>): <descrição>

Refs: <feature> <Tn>
```

- Tipos: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `style`, `revert`.
- Escopos: `repo`, `api`, `web`, `contract`, `catalogo`, `mcp`, `comunidade`, `conteudo`, `arch`, `ci`, `deploy`, `specs`.
- Um commit por tarefa, com a mensagem do campo `Commit` do `tasks.md`.
- Sem `Co-Authored-By` de modelo e sem menção a IA, tarefa ou requisito dentro do código e dos testes.

## Ao fechar uma tarefa
1. O portão da tarefa verde e o próprio diff relido.
2. `Status: done` no `tasks.md`, `npm run harness:check` sem erro e `.specs/HANDOFF.md` reescrito.
3. Um commit e `git push` de `develop`.

## Esteira
- No computador: `npm run verify` e os hooks do git.
- No GitHub (`.github/workflows/ci.yml`), em cada pull request e push em `main`: `verify` (`npm run verify`, com gitleaks) e `jornadas` (`npm run test:jornadas`, pilha em Docker e navegador). Sem segredos e só com permissão de leitura.
- Não há deploy automático: publicar é manual (`deploy/publicar.sh`), e agente nunca publica.

Merge, pull request para `main` e publicação são decisões humanas.
