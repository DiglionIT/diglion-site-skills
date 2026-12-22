# Publicar o Diglion Skills na VPS

O site é duas imagens Docker (a web e a API) ligadas pelo `docker-compose.yml`. O proxy da VPS (Caddy ou nginx) recebe o endereço `skills.diglion.com.br` e reparte o tráfego. Nenhum segredo é necessário no lançamento: o e-mail da semana ficou para a versão 2 (AD-022), então a chave do Resend não entra agora.

## O que o Gabriel precisa fazer (uma vez)

1. Apontar `skills.diglion.com.br` para a VPS Oracle (entrada de DNS).
2. Dizer qual proxy a VPS usa. Os dois exemplos já estão prontos em `deploy/proxy/`: `Caddyfile.exemplo` e `nginx.exemplo.conf`. As duas regras são as mesmas: `/mcp`, `/llms.txt`, `/catalogo.json`, `/health` e `/v1/*` vão para a API (porta 4200 da própria VPS); todo o resto vai para a web (porta 3200). O HTTPS é o do próprio proxy.
3. Ter Docker e Docker Compose instalados.

Duas coisas que o proxy precisa garantir:

- **Enviar `X-Forwarded-For` nas rotas da API.** O limite de chamadas vale por esse endereço; uma chamada sem o cabeçalho é tratada como vinda da própria web e não é limitada.
- **Alcançar as portas 4200 e 3200.** Elas só escutam na própria VPS (`127.0.0.1`). Se o proxy rodar num contêiner (Nginx Proxy Manager, por exemplo), ele precisa entrar na rede do compose e apontar para `api:8080` e `web:3000`.

O exemplo do nginx também limita `/api/` por endereço. O Caddy não traz esse limite de fábrica.

## Publicar (cada vez que o conteúdo ou o código mudar)

Na VPS, na pasta do repositório, já na versão que será publicada:

```bash
echo 'SITE_URL=https://skills.diglion.com.br' > .env   # só na primeira vez; ver "Variáveis" abaixo
sh deploy/publicar.sh
```

O script faz três coisas, nesta ordem, e para na primeira que falhar:

1. Constrói as imagens.
2. Confere o catálogo (`conteudo/`) com a mesma regra que a API usa para subir. Se algum arquivo de item estiver errado, ele diz qual e o que falta, e **a versão que está no ar não é tocada**.
3. Troca a versão no ar e espera as duas partes ficarem saudáveis.

Para só conferir o conteúdo, sem publicar: `sh deploy/publicar.sh --so-conferir`.

## Variáveis (arquivo `.env` ao lado do `docker-compose.yml`, fora do git)

| Variável             | Valor no lançamento                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`           | `https://skills.diglion.com.br`                                                                                            |
| `TRUST_PROXY`        | o padrão serve para proxy na própria VPS; o limite de chamadas é por IP, então confira que o IP que a API vê é o da pessoa |
| `RATE_LIMIT_MAX`     | `120` (padrão)                                                                                                             |
| `MCP_RATE_LIMIT_MAX` | `60` (padrão)                                                                                                              |
| `GA_MEASUREMENT_ID`  | o identificador `G-...` da propriedade do Google Analytics 4; vazio deixa as métricas desligadas                           |

O link do grupo do WhatsApp (P3) fica em `conteudo/site.md`, no campo `comunidade_url`. Sem ele, o botão da comunidade some e nada quebra.

## Google Analytics

1. Em analytics.google.com, criar a propriedade GA4 e um fluxo de dados da Web para `https://skills.diglion.com.br`. Manter a medição otimizada ligada (conta as trocas de página, a rolagem e os cliques para fora).
2. Colocar o identificador `G-...` em `GA_MEASUREMENT_ID` no `.env` e publicar de novo.
3. Em Administração, criar as dimensões personalizadas de evento `origem`, `alvo` e `resultados`.
4. Depois do primeiro evento, marcar `copiar_comando` como evento principal.

Só é contado quem aceita o aviso. Os eventos são `copiar_comando`, `abrir_link`, `guardar`, `entrar_comunidade` e `busca`.

## Conferir de fora, depois de publicar

```bash
curl -s https://skills.diglion.com.br/health
curl -s https://skills.diglion.com.br/llms.txt | head -3
curl -s https://skills.diglion.com.br/catalogo.json | head -c 200
curl -s -X POST https://skills.diglion.com.br/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | head -c 300
```

Depois abra o site no navegador (início, uma categoria, um kit, o Conectar ao Claude) e siga para o teste do conector num Claude limpo (T32).

## Voltar para a versão anterior

Volte o repositório para a versão que funcionava (`git checkout <versão>`) e rode `sh deploy/publicar.sh` de novo.
