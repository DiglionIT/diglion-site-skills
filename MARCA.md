# Marca Diglion

O código deste repositório é MIT e o catálogo é CC BY 4.0. **A marca não.**

O nome **Diglion**, o logo, o logotipo e o símbolo de asterisco (em `apps/web/components/brand/` e nos arquivos que os usam) e as fotos da equipe continuam sendo da Diglion, com todos os direitos reservados. A licença do código não dá permissão de usá-los.

## A fonte Alfabet

Os arquivos da fonte **Alfabet** (em `apps/web/app/fonts/`) são de Mateusz Machalski, com todos os direitos reservados, e a Diglion os usa com licença. Eles estão no repositório só para o site da Diglion funcionar, e **a licença MIT deste projeto não cobre a Alfabet**. Quem fizer um fork ou publicar o seu próprio site deve trocá-la por outra fonte ou comprar a licença dela. Veja `apps/web/app/fonts/LEIAME.md`.

## O que você pode fazer

- Rodar, estudar e modificar o código à vontade.
- Publicar o seu próprio site a partir dele, **com o seu nome e a sua marca no lugar da Diglion**.
- Dizer que o seu projeto "é baseado no Diglion Skills", com um link para este repositório.

## O que você não pode fazer

- Publicar um site que se passe pela Diglion ou que use o logo, o símbolo ou as fotos como se fosse dela.
- Usar o nome Diglion em nome de produto, domínio ou perfil de rede social.

## Como trocar a marca no seu fork

1. Troque os componentes de `apps/web/components/brand/` pelo seu logo.
2. Ajuste os nomes e textos em `apps/web/lib/copy/` e as cores em `apps/web/app/globals.css`.
3. Troque a foto da seção de comunidade (se a sua versão tiver uma) e o link do grupo em `conteudo/site.md`.
4. Troque a fonte Alfabet (veja acima) em `apps/web/app/layout.tsx`, `apps/web/lib/imagem-de-compartilhamento.tsx` e `apps/web/next.config.ts`. Fontes livres como a Hanken Grotesk servem.

Dúvidas sobre o uso da marca: abra uma issue neste repositório.
