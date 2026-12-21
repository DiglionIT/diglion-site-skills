# 02 Catálogo: Tasks

**Design:** `.specs/project/ARCHITECTURE.md` §5.1, §7 e §8 (esta feature não tem `design.md` próprio: o desenho do catálogo mora lá)
**Testes/Gates:** `.specs/codebase/TESTING.md`
**Status:** Draft, a aprovar. Tarefas T7 a T14 (numeração global). `[P]` marca tarefas que podem andar em paralelo.

---

## Execution Plan

### Phase 1: Domínio, fonte e conteúdo (Sequential)

```
T2 → T7 → T8 ──┬→ T9 → T14
               ├→ T10 [P] ──┐
               └→ T11 [P] ──┼→ T12 → T13
                  T3 ───────┘
```

(T12 também depende da T3, da feature 01-base. T14 depende da T9 e do pré-requisito P5.)

---

## Task Breakdown

### T7: Domínio do catálogo

**Status:** done

**What:** `Item`, `Kit`, `Categoria` e `ConfigDoSite`, com as regras de conferência:
- campos obrigatórios;
- categoria que existe;
- link `https` (sem ele, o item fica escondido);
- "combina com" válido;
- vencido em 90 dias (só aviso).
**Where:** `apps/api/src/modules/catalogo/domain/*`
**Depends on:** T2
**Reuses:** `defineUseCase` e erros de `shared/` (T2)
**Requirement:** CAT-01, CAT-02, CAT-04, CAT-05
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Um item válido passa
- [ ] Cada regra quebrada dá um erro de domínio claro
- [ ] Cinco tipos e três custos aceitos; qualquer outro valor é erro
- [ ] Item em mais de uma categoria aparece em todas
**Tests:** unit · **Gate:** API
**Commit:** `feat(catalogo): domínio do catálogo e regras de conferência`

---

### T8: Fonte em arquivos

**Status:** done

**What:** a porta `FonteDoCatalogo` e a implementação `FonteEmArquivos`, que:
- lê `conteudo/` com `gray-matter`;
- passa cada item pelo domínio;
- impede a API de subir quando há erro;
- guarda o catálogo em memória.
**Where:** `apps/api/src/modules/catalogo/application/portas/*`, `apps/api/src/modules/catalogo/infrastructure/fonte-em-arquivos.ts`
**Depends on:** T7
**Reuses:** o uso de `gray-matter` das vagas do site institucional da Diglion
**Requirement:** CAT-05, CAT-06
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Testes com uma pasta de exemplo cobrem item bom, campo faltando, categoria inexistente, "combina com" quebrado, link sem `https` (escondido) e item vencido (aviso, sem quebrar)
- [ ] Com erro, a API não sobe e diz qual arquivo e o que falta
**Tests:** integration · **Gate:** API
**Commit:** `feat(catalogo): fonte em arquivos com conferência ao subir`

---

### T9: Passar o catálogo do protótipo para arquivos

**Status:** done

**What:** os 73 itens viram 73 arquivos `conteudo/itens/*.md`, mais `kits.md` (com os sinais de cada kit), `categorias.md` e `site.md`.
**Where:** `conteudo/*`
**Depends on:** T8
**Reuses:** `dados.js` do protótipo aprovado (ver o item extra do STATE.md). A conversão é feita uma vez, e o script não fica no repositório.
**Requirement:** CAT-03, CAT-06
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] A API sobe com os 73 itens, as 9 categorias e os 5 kits, sem nenhum erro
- [ ] Teste de contagem verde
**Tests:** integration (um teste de contagem) · **Gate:** API
**Commit:** `feat(conteudo): 73 itens, 9 categorias e 5 kits em arquivos`

---

### T10: Busca [P]

**Status:** done

**What:** o serviço de busca no domínio e a consulta `buscar-itens`. Ignora acento; o nome pesa mais, os apelidos depois, e "Usamos na Diglion" desempata. Tem filtros de tipo, custo, "usamos" e categoria, e é paginada.
**Where:** `apps/api/src/modules/catalogo/domain/busca.ts`, `apps/api/src/modules/catalogo/application/use-cases/itens/buscar/*`
**Depends on:** T8
**Reuses:** a busca do protótipo aprovado
**Requirement:** NAV-02, NAV-03
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Testes com "legenda", "pentest", "seguranca" (sem acento), "vídeo" e o filtro de custo devolvem o esperado
- [ ] A busca olha o nome, a explicação, as categorias e os apelidos
- [ ] A paginação respeita o máximo de 100
**Tests:** unit · **Gate:** API
**Commit:** `feat(catalogo): busca sem acento com pesos e filtros`

---

### T11: Recomendação [P]

**Status:** done

**What:** o serviço de recomendação no domínio e a consulta `recomendar`. Usa os sinais por kit, dá o motivo de cada item, tira o que a pessoa já tem e devolve `perguntas_pendentes` quando a descrição é vaga.
**Where:** `apps/api/src/modules/catalogo/domain/recomendacao.ts`, `apps/api/src/modules/catalogo/application/use-cases/recomendar/*`
**Depends on:** T8
**Requirement:** MCP-05
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] 10 descrições de projeto de exemplo dão a lista esperada (site de clínica, reels, sistema novo, ideia de negócio, automação, uma vaga e outras)
- [ ] "O que eu já tenho" sai da lista
- [ ] A descrição vaga devolve perguntas
**Tests:** unit · **Gate:** API
**Commit:** `feat(catalogo): recomendação por sinais de kit, sem IA no servidor`

---

### T12: Rotas de leitura

**Status:** done

**What:** as rotas `GET /v1/categorias`, `/v1/itens`, `/v1/itens/{id}`, `/v1/kits`, `/v1/kits/{id}` e `/v1/site`, mais `POST /v1/recomendar`. Cada uma chama o seu caso de uso (`listar-categorias`, `detalhar-item`, `listar-kits`, `abrir-kit`, `ler-site` e os da T10 e T11). Id que não existe devolve `404` com os ids parecidos.
**Where:** `apps/api/src/modules/catalogo/application/use-cases/*`, `apps/api/src/modules/catalogo/http/rotas.ts`
**Depends on:** T3, T10, T11
**Requirement:** NAV-01, NAV-04, NAV-05, CAT-01
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Todas as rotas passam na conformidade com o contrato
- [ ] Cada erro do contrato tem um teste
- [ ] O teste pendente da T3 fica verde para estas rotas
**Tests:** integration · **Gate:** API
**Commit:** `feat(catalogo): rotas de leitura de categorias, itens, kits e recomendação`

---

### T13: Catálogo para a IA ler

**Status:** done

**What:** as consultas `exportar-llms` e `exportar-json`, com as rotas `/llms.txt` e `/catalogo.json`.
**Where:** `apps/api/src/modules/catalogo/application/use-cases/exportar/*`, `apps/api/src/modules/catalogo/http/*`
**Depends on:** T12
**Requirement:** MCP-03
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] As duas rotas respondem com os 73 itens
- [ ] O `/llms.txt` cabe em poucos milhares de palavras
**Tests:** integration · **Gate:** API
**Commit:** `feat(catalogo): llms.txt e catalogo.json`

---

### T14: Conferir links e comandos antes do lançamento

**Status:** blocked
**Blocked:** o Founder Pack saiu do catálogo (AD-023). Falta uma pessoa rodar `npm run conteudo:comandos` numa máquina limpa (Node 22.20 ou mais; o executor não roda código de terceiros) e devolver `docs/lancamento/comandos.md`; o item que falhar sai do lançamento. Ainda à mão: o link certo do Mermaid e abrir manychat.com. Feito aqui: `npm run conteudo:conferir` (links) e `-- --comandos` (existência dos repositórios), `conferido_em` atualizado em 69 itens, item sem link saiu das rotas.

**What:** um comando que abre cada link e lista o que respondeu errado. Os comandos `npx skills add` são conferidos um a um numa máquina limpa.
**Where:** `scripts/conferir-links.ts`, `conteudo/itens/*`
**Depends on:** T9, P5
**Requirement:** CAT-05
**Tools:** MCP: NONE · Skill: NONE
**Done when:**
- [ ] Zero link quebrado e todo comando de instalação testado
- [ ] O resultado vai para o `conferido_em` de cada item
- [ ] O item que falhar sai do lançamento
**Tests:** none · **Gate:** relatório sem falhas
**Commit:** `chore(conteudo): conferência de links e comandos antes do lançamento`

---

## Dependency Check

| Tarefa | Depende de | Fluxo | Ok |
|---|---|---|---|
| T7 | T2 | T2 → T7 | sim |
| T8 | T7 | T7 → T8 | sim |
| T9 | T8 | T8 → T9 | sim |
| T10 | T8 | T8 → T10 | sim |
| T11 | T8 | T8 → T11 | sim |
| T12 | T3, T10, T11 | {T3, T10, T11} → T12 | sim |
| T13 | T12 | T12 → T13 | sim |
| T14 | T9, P5 | T9 → T14 (P5 é pré-requisito da Diglion) | sim |

Tarefas `[P]` {T10, T11} não dependem entre si.

## Test Co-location Validation

| Tarefa | Cria | Matriz exige | A tarefa diz | Ok |
|---|---|---|---|---|
| T7 | `domain` | unit | unit | sim |
| T8 | `infrastructure` | integration | integration | sim |
| T9 | Conteúdo | integration (teste de contagem) | integration | sim |
| T10 | `domain` e `application` | unit | unit | sim |
| T11 | `domain` e `application` | unit | unit | sim |
| T12 | `application` e `http` | integration | integration | sim |
| T13 | `application` e `http` | integration | integration | sim |
| T14 | Conferência | none | none (relatório) | sim |
