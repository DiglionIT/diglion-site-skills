# Segurança

## Como avisar sobre uma vulnerabilidade

**Não abra uma issue pública.** Use o aviso privado do GitHub: na aba **Security** deste repositório, escolha **Report a vulnerability**. Descreva o problema, como reproduzir e o impacto que você enxerga.

Vamos confirmar o recebimento, avaliar e responder com o que faremos. Pedimos que você não divulgue o problema antes de haver correção.

## O que vale reportar

- Falhas na API ou no conector MCP (por exemplo, leitura de arquivos fora do catálogo, injeção, abuso do limite de requisições).
- Falhas na web (por exemplo, XSS ou vazamento de dados).
- Dependências com vulnerabilidade conhecida que afetem o projeto.

## O que este projeto não guarda

O site não tem login e não guarda dados de quem o usa. A lista "Meu kit" fica só no navegador da pessoa. Nenhum segredo deve aparecer no repositório: use `.env` (que o git ignora) e atualize o `.env.example` só com valores de exemplo. Se você encontrar uma chave ou senha versionada, avise pelo mesmo caminho privado.
