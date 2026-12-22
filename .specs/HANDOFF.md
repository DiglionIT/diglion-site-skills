# Handoff

**Atualizado:** 2026-12-22 · **Branch:** `fix/antes-de-publicar`, no PR #3 para a `main`

## Pronto
T1 a T13, T15 a T26, T28, T30 e T33 a T38; `npm run verify` e `npm run test:jornadas` verdes. T27 e T29 ficam na versão 2. Sem GitHub Actions: a esteira é local.

## Falta, na ordem
1. Juntar o PR #3 na `main`, se ainda estiver aberto (decisão do dono).
2. P2: DNS de `skills.diglion.com.br` e proxy (Gabriel); confirmar se o proxy roda em contêiner (`deploy/LEIAME.md`). T31: na VPS, `sh deploy/publicar.sh`.
3. Google Analytics: propriedade criada (conta "Diglion", "Diglion Skills"), dimensões `origem`, `alvo`, `resultados` e `copiar_comando` como evento principal. Falta `GA_MEASUREMENT_ID=G-8QYFTJQW0Q` no `.env` da VPS.
4. T32: testar o conector num Claude limpo. Opcional: link do grupo em `conteudo/site.md` (P3).

## Decisões e cuidados
- T14 (conferir os comandos de instalação): o dono decidiu em 22/12 lançar sem ela.
- O limite de chamadas vale por `x-forwarded-for`: sem o cabeçalho, a chamada é tratada como da própria web.
- Num ambiente limpo: Node 24, `npm install`, e Chrome para o Playwright.
- Evento novo entra no tipo `Medicao` (`apps/web/lib/metricas/eventos.ts`); nunca enviar texto digitado.
