# Design System: Diglion Skills

**Status:** Base extraída do protótipo navegável aprovado e da identidade visual do site da Diglion. O mapeamento definitivo para as variáveis do shadcn é feito na T4 (MAR-01, NAV-08).
**Regra:** nenhum hex, raio ou espaçamento solto em componente; os tokens ficam só em `apps/web/app/globals.css`.

> **Por que a marca do site, e não o design da intranet do Prospector?** O Diglion Skills é uma vitrine pública, editorial, que chega pelo Instagram no celular. Usa a identidade do site da Diglion. Os tokens densos de ferramenta interna do Prospector não entram (ver ARCHITECTURE §6).

## 1. Linguagem

- **Escuro é o padrão** (NAV-08), com o tema claro completo.
- **Azul `#0C67F0` = ação e foco** (botões, contador do Meu kit, anel de foco de 2px).
- **Ciano = rótulo e destaque.** Sobre fundo escuro, `#82E0F9`; no tema claro, `#0A55C8`, para manter o contraste.
- **Navy `#0B1B32` e azul escuro `#002970`** são fundos secundários e de destaque; a conversa de exemplo da página Conectar ao Claude usa um painel navy escuro nos dois temas.
- Superfícies em três níveis (fundo, cartão, realce) com borda de 1px; sombra só em overlay e na busca em destaque.
- **MAR-03: sem "cara de IA".** Sem emoji, clipart nem gradiente decorativo; hierarquia tipográfica clara e espaço generoso. A régua é a do Impeccable, conferida na esteira (detector) e na revisão de cada tela.

## 2. Tokens (do protótipo aprovado)

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `bg` | `#F5F7F7` | `#08090A` | Fundo da página |
| `bg2` | `#FFFFFF` | `#0E1012` | Cartões, campo de busca, botões |
| `bg3` | `#E9EDEE` | `#14171A` | Chips, realces |
| `ink` | `#08090A` | `#F5F7F7` | Texto principal |
| `mut` | `#525354` | `#9DA2A5` | Texto secundário |
| `line` | `#D2D5D6` | `#1F2326` | Bordas |
| `blue` | `#0C67F0` | `#0C67F0` | Ação e foco |
| `cyan` | `#0A55C8` | `#82E0F9` | Rótulos, contagens, destaque |
| `navy` | `#0B1B32` | `#0B1B32` | Fundo secundário |
| `deep` | `#002970` | `#002970` | Fundo secundário alternativo |

Paleta de marca completa: azul claro `#BED7FF` (subtítulos sobre fundo escuro), cinzas `#D2D5D6`, `#9DA2A5` e `#525354`. Cor nunca é o único sinal de estado: sempre vem com texto ou ícone.

Na T4 esses tokens são mapeados para as variáveis do shadcn (`--background`, `--card`, `--primary`, `--ring` e as demais) em `globals.css`, com as classes de marca disponíveis via `@theme inline`.

## 3. Tipografia

- **Hanken Grotesk** (400, 500, 600 e 700): títulos e texto corrido, em caixa normal. É a fonte livre (OFL) que substitui a Alfabet no repositório aberto; a Alfabet é comercial e fica fora dele.
- **Chivo Mono** (400 e 500): rótulos, kickers, contagens, numeração e atalhos de teclado. **Sempre maiúsculas**, com `letter-spacing` entre 0,05em e 0,12em.
- As fontes são servidas do próprio site (`font-display: swap`); **nenhuma fonte de fora** (Inter, Geist e similares).
- Pendência: confirmar a licença de uso web das duas (Q-10 no STATE.md).

## 4. Forma e componentes

- **Raios:** campos e botões 10px; cartões e kits 14px; a grade de categorias 16px; chips e contadores totalmente arredondados; chaves de teclado 5px.
- **Alturas:** botão 44px; campo de busca do cabeçalho 40px; busca grande da página inicial 60px. Alvos de toque confortáveis no celular (NAV-07).
- **Foco:** `outline: 2px solid` azul, com `outline-offset: 2px`, sempre visível por teclado.
- **Componentes que o produto precisa:** cabeçalho com menu e busca, rodapé, cartão de categoria com contagem, cartão de item com chips de tipo e custo, kit com itens em ordem de uso, botão Copiar com confirmação, janela de busca `cmdk`, contador do Meu kit, caixa de comunidade, formulário de e-mail, painel de conversa de exemplo, página "não achei".
- **Textos** vêm de `lib/copy/`, em português do Brasil.

## 5. Logo

- Logotipo (palavra branca com símbolo `#0C67F0`) no cabeçalho, que nunca fica sobre fundo claro.
- O rótulo do produto ao lado do logo vai em Chivo Mono, em ciano, com uma linha de separação.
- Símbolo: asterisco de 8 pontas em `#0C67F0`.
