# 07 Métricas: Tasks

**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** T33 e T34.

---

## Task Breakdown

### T33: Google Analytics com aceite e página de privacidade

**Status:** done

**What:** aviso de aceite, carregamento do GA4 só depois do aceite, identificador lido em tempo de execução, página `/privacidade` e link no rodapé.
**Where:** `apps/web/lib/metricas/*`, `apps/web/components/metricas/*`, `apps/web/app/privacidade/page.tsx`, `apps/web/app/api/config-metricas/route.ts`, `docker-compose.yml`, `deploy/LEIAME.md`, `.env.example`
**Depends on:** T30
**Requirement:** MET-01, MET-02
**Done when:**
- [x] Sem identificador não há aviso nem chamada ao Google
- [x] Nada do Google carrega antes do aceite
- [x] A escolha é lembrada e pode ser trocada em `/privacidade`
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): google analytics com aceite e página de privacidade`

---

### T34: Eventos de uso

**Status:** pending

**What:** `copiar_comando`, `abrir_link`, `guardar`, `entrar_comunidade` e `busca`.
**Where:** `apps/web/components/*`, `apps/web/e2e/metricas.spec.ts`
**Depends on:** T33
**Requirement:** MET-03
**Done when:**
- [ ] Cada ação registra o evento com os parâmetros da spec
- [ ] O texto da busca não vai em nenhum evento
**Tests:** e2e · **Gate:** Web
**Commit:** `feat(web): eventos de uso no google analytics`
