# 08 Endurecimento: Specification

**Escopo:** Small · **Tarefas:** T35 a T38
**Fonte:** revisão antes da publicação, 22/12/2026 · **Depende de:** 04-conector e 06-lancamento

## Problem Statement

O site é público e sem login: uma pessoa não pode conseguir tirá-lo do ar para as outras, nem uma contribuição de fora pode levar um comando escondido até quem copia.

## Out of Scope

| Feature | Reason |
|---|---|
| Content-Security-Policy completa | Precisa listar os endereços do Google Analytics e ser testada à parte |
| Testes automáticos em PR de fora | O projeto não usa GitHub Actions (AD-013) |

## User Stories

### P1: O conector sempre responde (SEG-01)

1. WHEN chega um pedido de assinatura em `/mcp` THEN SHALL responder na hora, sem manter a conexão aberta.
2. WHEN o corpo de `/mcp` é uma lista THEN SHALL recusar com o erro padrão.

### P1: O limite é por pessoa (SEG-02)

1. WHEN a chamada vem de fora, com `x-forwarded-for` posto pelo proxy, THEN SHALL contar no limite daquele endereço.
2. WHEN a chamada vem da própria web, sem esse cabeçalho, THEN SHALL não contar no limite.
3. WHEN o proxy é o nginx do exemplo THEN SHALL limitar `/api/` por endereço.

### P1: Comando de uma linha só (SEG-03)

1. WHEN `instalar` tem quebra de linha ou caractere invisível THEN o catálogo SHALL recusar o item, dizendo o campo.

### P2: Proteções do site e dos contêineres (SEG-04)

1. WHEN uma página do site é servida THEN SHALL impedir que outro site a mostre em moldura, impedir a troca do tipo do arquivo e pedir HTTPS.
2. WHEN os contêineres rodam THEN SHALL ter teto de tamanho de log e de memória.

## Requirement Traceability

| Requirement | Descrição | Status |
|---|---|---|
| SEG-01 | O conector responde a todo pedido e recusa lotes | Verified |
| SEG-02 | Limite de chamadas por pessoa, sem contar a própria web | Verified |
| SEG-03 | Comando de instalação de uma linha, sem caractere invisível | Verified |
| SEG-04 | Cabeçalhos de segurança e tetos nos contêineres | Verified |
