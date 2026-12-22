# Handoff

**Atualizado:** 2026-12-22 · **Branch:** `develop` (commits locais, sem push)

## Pronto
T1 a T13, T15 a T26, T28, T30, T33 e T34. T33 e T34: Google Analytics 4 com aceite, página `/privacidade` e eventos de uso (AD-024). T27 e T29 seguem na versão 2.

## Próxima tarefa
T31 (publicar) depende de T14 e P2. O dono decidiu em 22/12 não fazer a conferência dos comandos da T14 antes do lançamento e corrigir se houver reclamação.

## Pendências do dono
- P2: DNS e proxy com o Gabriel; depois `sh deploy/publicar.sh` na VPS.
- Google Analytics: criar a propriedade, pôr `GA_MEASUREMENT_ID` no `.env` da VPS e criar as dimensões (passo a passo em `deploy/LEIAME.md`).
- P3 (opcional): link do grupo em `conteudo/site.md`.

## Convenções
- Evento novo entra no tipo `Medicao` (`apps/web/lib/metricas/eventos.ts`); nunca enviar texto digitado.
- O identificador é lido em execução por `/api/config-metricas`; os testes simulam essa rota e bloqueiam o Google.
