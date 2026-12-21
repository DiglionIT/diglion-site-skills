# Constituição da API

Regras de `apps/api`. Toda tarefa obedece; `npm run test:arch` confere as de camada.

## Decisões travadas
- Node 24, TypeScript `strict` com `noUncheckedIndexedAccess`, ESM.
- Fastify 5. Clean Architecture modular com CQRS. Módulos: `catalogo`, `mcp`, `comunidade`.
- Sem banco, fila, login ou IA no servidor. O catálogo vem de `conteudo/`, atrás da porta `FonteDoCatalogo`.
- Contrato OpenAPI 3.1 primeiro, em `packages/contract/openapi.yaml`.

## Contrato antes do código
1. Endpoint novo ou alterado: edite o `openapi.yaml`, rode `npm run contract:gen`, depois implemente.
2. As rotas registradas são as do contrato; o teste de conformidade quebra a esteira se divergirem.
3. Arquivos gerados nunca são editados à mão.

## Camadas de cada módulo
1. `domain` não importa nada de fora (só `shared/errors` e utilitários puros). Sem Fastify, SDK ou `process.env`.
2. `application` importa `domain` e `shared`; fala com o mundo só por portas declaradas no próprio módulo.
3. `infrastructure` implementa as portas.
4. `http` só valida o formato, chama o caso de uso e mapeia a resposta. Sem regra de negócio.
5. `mcp` usa só a `application` do catálogo; `comunidade` não importa outro módulo.
6. A montagem de tudo fica em `app.ts`.

## Casos de uso
1. Um por operação, com `defineUseCase`: Logging, Validation e Authorization, contra portas.
2. Pasta: `modules/<m>/application/use-cases/<recurso>/<operacao>/{query|command,handler,validator}.ts`.
3. O validator (zod) cuida do formato; a regra de negócio mora no domínio.
4. Consulta nunca muda estado e é sempre limitada (`limite` máximo no contrato).

## Erros
1. Só o catálogo de `shared/errors`, em `problem+json` (RFC 9457) com `code` fixo e `request-id`.
2. Nunca `throw new Error` para fluxo de negócio. Erro desconhecido vira 500 genérico, sem pilha e sem mensagem interna.
3. Todo erro de rota está declarado no contrato e tem um teste que o produz.

## Segurança
1. Tudo é público e só de leitura, menos `POST /v1/inscricoes`. O limite de chamadas vale em todas as rotas.
2. Entrada validada; helmet ativo; pino com redaction de `authorization`, senhas, chaves e tokens.
3. Nenhum dado da pessoa: só e-mail e data do aceite, e no Resend.
4. Segredos só por variável de ambiente, validadas por zod na subida (o erro lista nomes, nunca valores).

## Qualidade
1. Unitário: domínio e casos de uso, com fakes das portas. Integração: rotas, conformidade e a leitura de `conteudo/`.
2. Typecheck, lint, testes, arquitetura e `contract:check` verdes antes de cada commit.
