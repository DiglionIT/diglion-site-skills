const TEST_FILE = '\\.test\\.ts$';
const OWN_MODULE = '^src/modules/$1/';

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'domain-is-pure',
      comment:
        'domain importa só o próprio domain e utilitários puros de shared (errors e context). Sem Fastify, zod, SDKs, módulos do Node nem outras camadas.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain/', pathNot: TEST_FILE },
      to: {
        pathNot: ['^src/modules/[^/]+/domain/', '^src/shared/(errors|context)(/|\\.ts$)'],
      },
    },
    {
      name: 'domain-no-errors-zod',
      comment:
        'domain importa shared/errors pelo index (puro), nunca shared/errors/zod.ts, que depende do zod.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain/' },
      to: { path: '^src/shared/errors/zod\\.ts$' },
    },
    {
      name: 'application-only-domain-and-shared',
      comment:
        'application importa só o próprio domain e application e o shared, falando com o mundo por portas. Exceções: os pacotes zod (validators) e o SDK do MCP (servidor do conector) e a application do catálogo (o conector usa os casos de uso dele).',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/application/', pathNot: TEST_FILE },
      to: {
        pathNot: [
          `${OWN_MODULE}(domain|application)/`,
          '^src/modules/catalogo/application/',
          '^src/shared/',
          '(^|/)node_modules/zod/',
          '(^|/)node_modules/@modelcontextprotocol/server/',
        ],
      },
    },
    {
      name: 'http-only-application-and-shared',
      comment:
        'http valida o formato e chama o caso de uso: importa só a application do módulo, o shared e a borda global de src/http.',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/http/', pathNot: TEST_FILE },
      to: {
        path: '^src/modules/',
        pathNot: `${OWN_MODULE}(application|http)/`,
      },
    },
    {
      name: 'modules-talk-only-through-application',
      comment:
        'Um módulo usa outro só pelos casos de uso públicos (application); nunca o domain, a infrastructure ou o http do outro.',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/[^/]+/(domain|infrastructure|http)/',
        pathNot: OWN_MODULE,
      },
    },
    {
      name: 'mcp-only-catalogo-application',
      comment: 'mcp só usa a application do catálogo e nenhum outro módulo.',
      severity: 'error',
      from: { path: '^src/modules/mcp/' },
      to: {
        path: '^src/modules/',
        pathNot: ['^src/modules/mcp/', '^src/modules/catalogo/application/'],
      },
    },
    {
      name: 'comunidade-isolated',
      comment: 'comunidade não conhece o catálogo nem o mcp: não importa nenhum outro módulo.',
      severity: 'error',
      from: { path: '^src/modules/comunidade/' },
      to: { path: '^src/modules/', pathNot: '^src/modules/comunidade/' },
    },
    {
      name: 'catalogo-isolated',
      comment: 'catalogo é o núcleo: não importa mcp nem comunidade.',
      severity: 'error',
      from: { path: '^src/modules/catalogo/' },
      to: { path: '^src/modules/(mcp|comunidade)/' },
    },
    {
      name: 'tests-of-pure-layers-no-infrastructure',
      comment:
        'Testes unitários de domain e application não importam infrastructure: usam fakes em memória.',
      severity: 'error',
      from: { path: `^src/modules/[^/]+/(domain|application)/.*${TEST_FILE}` },
      to: { path: ['^src/modules/[^/]+/infrastructure/', '^src/infrastructure/'] },
    },
    {
      name: 'shared-no-modules',
      comment: 'shared é o kernel: não depende de nenhum módulo.',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/modules/' },
    },
    {
      name: 'edge-no-modules',
      comment:
        'A borda global (src/http) e a infrastructure global não dependem de módulos; só app.ts compõe tudo.',
      severity: 'error',
      from: { path: '^src/(http|infrastructure)/' },
      to: { path: '^src/modules/' },
    },
    {
      name: 'no-unresolvable',
      comment: 'Import que não resolve esconde violações de camada.',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'no-circular',
      comment: 'Dependência circular esconde acoplamento e quebra a ordem de carga do ESM.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      mainFields: ['module', 'main', 'types', 'typings'],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};
