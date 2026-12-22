# Como contribuir

Obrigado por querer ajudar. O Diglion Skills é um catálogo aberto, e a maior parte das contribuições é **só texto**: sugerir uma skill nova, corrigir uma descrição, atualizar um link que quebrou. Para isso você não precisa mexer em código.

Ao contribuir, você concorda que o seu texto entra sob a licença de [`LICENSE-CONTEUDO.md`](./LICENSE-CONTEUDO.md) (CC BY 4.0) e o seu código sob a [`LICENSE`](./LICENSE) (MIT).

## 1. Sugerir ou corrigir um item do catálogo

Cada item é um arquivo em [`conteudo/itens/`](./conteudo/itens/). O nome do arquivo é o identificador, em minúsculas e com hífen (`agent-browser.md`).

```markdown
---
nome: "Impeccable"
tipo: skill
categorias: [design, seguranca]
custo: gratis
link: https://github.com/pbakaus/impeccable
instalar: "npx skills add pbakaus/impeccable"
combina: [taste-skill, web-design-guidelines]
apelidos: [design, ui, ux, "revisão", auditoria]
conferido_em: 2026-12-19
---
O que faz: Uma frase, em linguagem simples, sobre o que a ferramenta entrega.

Quando usar: Uma frase sobre em que momento do trabalho ela ajuda.
```

Regras que a API confere ao subir (se algo estiver errado, ela avisa o campo):

- **`tipo`:** `skill`, `repositorio`, `mcp`, `site` ou `ferramenta`.
- **`custo`:** `gratis`, `freemium` ou `pago`.
- **`categorias`:** pelo menos uma, entre as de [`conteudo/categorias.md`](./conteudo/categorias.md).
- **`link`:** obrigatório e `https`. Sem ele o item não aparece.
- **`conferido_em`:** a data em que **você** abriu o link e confirmou que funciona, no formato `AAAA-MM-DD`. Passando de 90 dias, o item entra na lista de revisão.
- **`combina`:** só identificadores de itens que já existem.
- **Texto:** claro e curto, sem adjetivo de propaganda. Diga o que a ferramenta faz, não que ela é "incrível".

Não preencha `usamos: true`. Esse campo ("Usamos na Diglion") só quem mantém o projeto define.

Antes de abrir o pull request, rode:

```bash
npm install
npm run conteudo:conferir   # confere os links dos itens
npm run test:int -w @skills/api
```

## 2. Corrigir um erro ou melhorar o código

1. Abra uma issue descrevendo o problema, se ainda não existir, antes de começar algo grande.
2. Faça um fork e crie um ramo a partir de `develop` (`fix/descricao-curta`). Não envie nada direto para `main`.
3. Rode `npm install` (isso ativa os hooks do git) e `npm run dev` (web em `localhost:3000` e API em `localhost:8080`).
4. Antes do pull request, rode `npm run verify`. Ele confere lint, tipos, testes, arquitetura, ponta a ponta, contrato e build. Leva alguns minutos e precisa estar verde.

### Como o código é organizado

- **`apps/web`:** Next.js. Só conversa com a API pelo contrato OpenAPI.
- **`apps/api`:** Fastify em camadas (`domain`, `application`, `infrastructure`, `http`). Os testes de arquitetura impedem que uma camada importe a de fora dela.
- **`packages/contract`:** o contrato OpenAPI; a web e a API são gerados e conferidos contra ele (`npm run contract:gen`).
- **`conteudo/`:** o catálogo, em arquivos `.md`, sem banco de dados.

As regras de cada lado estão em [`docs/engineering/`](./docs/engineering/).

### Regras da web (detalhes em `docs/engineering/constitution-web.md`)

- Cores só por tokens definidos em `apps/web/app/globals.css`: nada de hex, rgb ou tamanho arbitrário no componente (o lint confere).
- Todo texto de tela fica em `apps/web/lib/copy/`, em português do Brasil.
- Só as fontes que já estão no projeto, servidas do próprio site, e ícones só do `lucide-react`. Não envie arquivos de fontes comerciais.
- Toda tela tem estado de carregamento, vazio e erro, e funciona por teclado, sem rolagem horizontal em 375 px.
- Dados só pelo cliente gerado do contrato; a web nunca lê `conteudo/` nem importa a API.
- O GitHub Actions repete a verificação no pull request, mas rode `npm run verify` antes de enviar.

### Commits

[Conventional Commits](https://www.conventionalcommits.org/pt-br/), no imperativo, minúsculo, sem ponto final e com até 72 caracteres na primeira linha:

```
feat(web): filtro por custo na busca
fix(conteudo): corrige link da skill de vídeo
```

Escopos: `repo`, `api`, `web`, `contract`, `catalogo`, `mcp`, `comunidade`, `conteudo`, `arch`, `deploy`, `specs`. Sem `--no-verify` e sem force push em ramo compartilhado.

## 3. O que acontece com o seu pull request

O GitHub Actions roda o `npm run verify` e as jornadas no navegador (`npm run test:jornadas`). Quem mantém o projeto lê e responde. Só a equipe da Diglion faz merge em `main` e publica o site. Se o pedido mudar o jeito do produto (uma tela nova, uma categoria nova), o mais provável é pedirmos uma conversa na issue antes.

## Conduta e segurança

Participar significa seguir o [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md). Para vulnerabilidades, siga o [`SECURITY.md`](./SECURITY.md) e **não** abra issue pública.
