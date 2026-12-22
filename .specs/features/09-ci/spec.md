# 09 CI: Specification

**Escopo:** Small · **Tarefas:** T39
**Fonte:** decisão do dono em 22/12/2026 · **Depende de:** 01-base e 06-lancamento

## Problem Statement

O repositório é público: uma mudança de fora precisa ser conferida antes de entrar, sem depender do computador de quem a enviou.

## Out of Scope

| Feature | Reason |
|---|---|
| Deploy automático | Publicar é manual (`deploy/publicar.sh`) e é decisão do dono |
| Dependabot | Fica para depois |

## User Stories

### P1: Todo pull request é conferido (CI-01)

1. WHEN um pull request é aberto ou atualizado, ou há push em `main`, THEN a esteira SHALL rodar o `verify` (com gitleaks) e as jornadas no navegador com a pilha em Docker.
2. WHEN a esteira roda THEN SHALL não usar segredos e SHALL ter só permissão de leitura.

## Requirement Traceability

| Requirement | Descrição | Status |
|---|---|---|
| CI-01 | A esteira roda em cada pull request e push em `main` | Verified |
