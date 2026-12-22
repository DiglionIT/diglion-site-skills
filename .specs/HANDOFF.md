# Handoff

**Atualizado:** 2026-12-22 · **Branch:** `ci/testes-em-pr`

## Pronto
T1 a T13, T15 a T26, T28, T30 e T33 a T39. PR #3 (correções de segurança) já está na `main`. T27 e T29 ficam na versão 2.
CI no GitHub Actions (AD-025): `verify` e `jornadas` em cada pull request e push em `main`. Sem deploy automático.

## Falta, na ordem
1. P2: DNS de `skills.diglion.com.br` e proxy (Gabriel); confirmar se o proxy roda em contêiner (`deploy/LEIAME.md`).
2. T31: na VPS, com `GA_MEASUREMENT_ID=G-8QYFTJQW0Q` no `.env`, `sh deploy/publicar.sh`.
3. T32: testar o conector num Claude limpo. Opcional: link do grupo do WhatsApp em `conteudo/site.md` (P3).

## Decisões e cuidados
- T14 (conferir os comandos de instalação): o dono decidiu em 22/12 lançar sem ela.
- O limite de chamadas vale por `x-forwarded-for`: sem o cabeçalho, a chamada é tratada como da própria web.
- Num ambiente limpo: Node 24, `npm install`, e Chrome para o Playwright.
- Evento novo entra no tipo `Medicao` (`apps/web/lib/metricas/eventos.ts`); nunca enviar texto digitado.
