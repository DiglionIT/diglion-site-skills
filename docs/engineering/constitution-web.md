# Constituição da web

Regras de `apps/web`. Toda tarefa obedece.

## Decisões travadas
- Next.js 16 com App Router, TypeScript `strict`, `output: "standalone"`.
- Server Components por padrão; `"use client"` só com interação ou hook.
- Dados só pelo cliente gerado do contrato (`openapi-fetch`). A web nunca importa a API nem lê `conteudo/`.
- shadcn/ui e Tailwind v4 com a marca da Diglion. Escuro é o tema padrão; o claro também existe.
- Só português do Brasil, com todos os textos de UI em `lib/copy/`.

## Design system
1. Nenhum hex, rgb, hsl ou oklch em componente: só tokens, definidos em `app/globals.css`.
2. Nenhum raio, espaçamento ou tamanho arbitrário (`rounded-[7px]`, `p-[13px]`).
3. Só as fontes Hanken Grotesk e Chivo Mono, ambas livres (licença OFL), servidas do próprio site. Nada de Inter, Geist e similares. A Alfabet, fonte comercial da marca Diglion, não entra no repositório.
4. Ícones só do `lucide-react`.
5. Estado nunca só por cor: texto ou ícone junto.
6. Componente novo só se não houver equivalente em `components/ui`; variação vira `variant`.
7. Sem "cara de IA": o detector do Impeccable roda na esteira.

## Toda tela
1. Tem os estados de carregamento, vazio, erro e conteúdo.
2. É acessível: teclado, foco visível, rótulos, contraste AA.
3. Sem rolagem horizontal em 375 px.
4. Todo segmento com dados tem `loading.tsx` e `error.tsx`; `notFound()` quando a API responde 404.

## Dados
1. Tipos vêm do contrato; nunca redeclarados à mão. Zero `any`.
2. Erro da API tratado pelo `code` do `problem+json`, nunca engolido.
3. O Meu kit fica no navegador; o site não envia dado da pessoa a lugar nenhum.

## Qualidade
1. Fluxo crítico: Playwright contra a API simulada (Prism do contrato).
2. Typecheck, lint, build e testes verdes antes de cada commit.
