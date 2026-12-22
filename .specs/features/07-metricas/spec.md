# 07 Métricas: Specification

**Escopo:** Small · **Tarefas:** T33 e T34
**Fonte:** pedido do dono em 22/12/2026 · **Depende de:** 03-site e 05-comunidade

## Problem Statement

Depois de publicar, o dono precisa saber se o site é usado: quantas pessoas entram, se ficam e navegam, e se levam alguma coisa dele.

## Goals

- [ ] Visitas, páginas e engajamento aparecem no Google Analytics 4
- [ ] Copiar um comando, abrir o link de uma skill, guardar no kit, entrar na comunidade e buscar viram eventos
- [ ] Nada é enviado ao Google sem o aceite da pessoa

## Out of Scope

| Feature | Reason |
|---|---|
| Saber se a pessoa instalou de fato | A instalação acontece na máquina dela; o sinal é a cópia do comando |
| Uso do conector (`/mcp`) | Não passa pelo navegador; segue em MCP-06 |
| Painel próprio | Os números são lidos no próprio Google Analytics |

## User Stories

### P1: Medir com aceite (MET-01, MET-02)

1. WHEN não há `GA_MEASUREMENT_ID` THEN o site SHALL não mostrar aviso nem carregar o Google.
2. WHEN há identificador e a pessoa ainda não escolheu THEN SHALL mostrar um aviso com "Aceitar" e "Recusar" com o mesmo acesso, sem carregar o Google.
3. WHEN a pessoa aceita THEN SHALL carregar o Google Analytics, sem sinais de publicidade, e lembrar a escolha.
4. WHEN a pessoa recusa THEN SHALL não carregar nada e não perguntar de novo.
5. WHEN a pessoa abre `/privacidade` THEN SHALL ler o que é medido e poder trocar a escolha.

### P1: Eventos de uso (MET-03)

1. WHEN um comando ou prompt é copiado THEN SHALL registrar `copiar_comando` com `origem` e `alvo`.
2. WHEN o link de uma skill é aberto THEN SHALL registrar `abrir_link` com `alvo`.
3. WHEN um item ou kit é guardado THEN SHALL registrar `guardar` com `origem` e `alvo`.
4. WHEN o botão da comunidade é usado THEN SHALL registrar `entrar_comunidade` com `origem`.
5. WHEN a janela de busca é fechada depois de um resultado THEN SHALL registrar `busca` com `resultados`, sem o texto digitado.

## Requirement Traceability

| Requirement | Descrição | Status |
|---|---|---|
| MET-01 | Google Analytics só com identificador configurado e aceite | Verified |
| MET-02 | Página de privacidade com troca da escolha | Verified |
| MET-03 | Eventos de uso, sem texto digitado nem dado pessoal | Verified |
