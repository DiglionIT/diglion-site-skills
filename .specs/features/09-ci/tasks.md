# 09 CI: Tasks

**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** T39.

---

## Task Breakdown

### T39: Esteira no GitHub

**Status:** done

**What:** rodar o `verify` e as jornadas no GitHub Actions.
**Where:** `.github/workflows/ci.yml`
**Depends on:** T38
**Requirement:** CI-01
**Done when:**
- [x] Pull request e push em `main` rodam `verify` e `jornadas`
- [x] Sem segredos e só com permissão de leitura
**Tests:** none · **Gate:** Base
**Commit:** `ci: rodar a esteira em cada pull request`
