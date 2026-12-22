# Handoff

**Atualizado:** 2026-12-22 · **Branch:** `develop` (o PR leva para a `main`)

## Pronto
T1 a T13, T15 a T26, T28, T30, T33 e T34. T33 e T34: Google Analytics 4 com aceite, página `/privacidade` e eventos de uso (AD-024). T27 e T29 seguem na versão 2.

## Próxima tarefa
T31 (publicar) depende de T14 e P2. O dono decidiu em 22/12 não fazer a conferência dos comandos da T14 antes do lançamento e corrigir se houver reclamação.

## Pendências do dono
- P2: DNS e proxy com o Gabriel; depois `sh deploy/publicar.sh` na VPS.
- Google Analytics (deixado para depois em 22/12; o código está pronto): 1) propriedade GA4 com fluxo Web para `https://skills.diglion.com.br`, medição otimizada ligada; 2) `GA_MEASUREMENT_ID=G-...` no `.env` da VPS (o identificador é público) e publicar; 3) dimensões de evento `origem`, `alvo`, `resultados` e `copiar_comando` como evento principal.
- P3 (opcional): link do grupo em `conteudo/site.md`.

## Convenções
- Evento novo entra no tipo `Medicao` (`apps/web/lib/metricas/eventos.ts`); nunca enviar texto digitado.
- O identificador é lido em execução por `/api/config-metricas`; os testes simulam essa rota e bloqueiam o Google.
