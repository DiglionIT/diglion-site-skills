# 08 Endurecimento: Tasks

**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** T35 a T38.

---

## Task Breakdown

### T35: Conector sempre responde

**Status:** done

**What:** desligar as assinaturas do SDK e recusar corpo em lista.
**Where:** `apps/api/src/modules/mcp/http/rota.ts`, `apps/api/test/conector-mcp.int.test.ts`
**Depends on:** T33
**Requirement:** SEG-01
**Done when:**
- [x] Assinatura responde na hora
- [x] Lista é recusada
**Tests:** integration · **Gate:** API
**Commit:** `fix(mcp): responder a assinatura na hora e recusar lotes`

---

### T36: Limite por pessoa

**Status:** done

**What:** isentar do limite as chamadas sem `x-forwarded-for` e limitar `/api/` no exemplo do nginx.
**Where:** `apps/api/src/app.ts`, `apps/api/test/*`, `deploy/proxy/*`, `deploy/LEIAME.md`
**Depends on:** T35
**Requirement:** SEG-02
**Done when:**
- [x] Chamada da web não gasta cota
- [x] Chamada de fora continua limitada por endereço
**Tests:** integration · **Gate:** API
**Commit:** `fix(api): limitar por pessoa sem contar as chamadas da web`

---

### T37: Comando de instalação de uma linha

**Status:** done

**What:** recusar quebra de linha e caractere invisível em `instalar`.
**Where:** `apps/api/src/modules/catalogo/domain/item.ts` e o teste do domínio
**Depends on:** T36
**Requirement:** SEG-03
**Done when:**
- [x] Item com comando de duas linhas é recusado
- [x] O catálogo atual continua carregando
**Tests:** unit · **Gate:** API
**Commit:** `fix(catalogo): recusar comando de instalação com mais de uma linha`

---

### T38: Cabeçalhos do site e tetos dos contêineres

**Status:** done

**What:** cabeçalhos de segurança no Next; rotação de log e teto de memória no compose.
**Where:** `apps/web/next.config.ts`, `apps/web/e2e/*`, `docker-compose.yml`, `deploy/LEIAME.md`
**Depends on:** T37
**Requirement:** SEG-04
**Done when:**
- [x] Páginas saem com os cabeçalhos
- [x] `docker compose config` mostra log e memória limitados
**Tests:** e2e · **Gate:** Web
**Commit:** `fix(deploy): cabeçalhos de segurança e tetos nos contêineres`
