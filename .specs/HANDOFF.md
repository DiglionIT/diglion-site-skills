# Handoff

**Atualizado:** 2026-12-22 · **Branch:** `develop` · **PR aberto para a `main`:** #2 (Google Analytics)

## Pronto
T1 a T13, T15 a T26, T28, T30, T33 e T34; `npm run verify` verde. T33 e T34: GA4 com aceite, `/privacidade` e eventos (AD-024). T27 e T29 ficam na versão 2. Sem GitHub Actions: a esteira é local.

## Falta, na ordem
1. Merge do PR #2: a `main` pede revisão; um administrador aprova ou junta sem revisão.
2. P2: DNS de `skills.diglion.com.br` e proxy (Gabriel). T31: na VPS, `sh deploy/publicar.sh` (`deploy/LEIAME.md`).
3. Google Analytics (deixado para depois): propriedade GA4 com fluxo Web para o endereço, medição otimizada ligada; `GA_MEASUREMENT_ID=G-...` no `.env` da VPS e publicar; dimensões de evento `origem`, `alvo`, `resultados`; `copiar_comando` como evento principal.
4. T32: testar o conector num Claude limpo. Opcional: link do grupo em `conteudo/site.md` (P3).

## Decisões e cuidados
- T14 (conferir os comandos de instalação): o dono decidiu em 22/12 lançar sem ela e corrigir se houver reclamação.
- Num ambiente limpo: Node 24, `npm install`, e Chrome para o Playwright (`npx playwright install --with-deps chrome`). Máquina sobrecarregada estoura o limite de 5 s dos testes de arquitetura.
- Evento novo entra no tipo `Medicao` (`apps/web/lib/metricas/eventos.ts`); nunca enviar texto digitado. Os testes simulam `/api/config-metricas` e bloqueiam o Google.
