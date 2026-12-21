import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const apiDir = fileURLToPath(new URL('..', import.meta.url));
const config = join(apiDir, '.dependency-cruiser.cjs');
const depcruise = join(apiDir, '..', '..', 'node_modules', '.bin', 'depcruise');

const TSCONFIG = JSON.stringify({
  compilerOptions: { module: 'NodeNext', moduleResolution: 'NodeNext', target: 'ES2023' },
  include: ['src'],
});

const workdirs: string[] = [];

function cruise(files: Record<string, string>): string[] {
  const dir = mkdtempSync(join(tmpdir(), 'skills-arch-'));
  workdirs.push(dir);
  writeFileSync(join(dir, 'tsconfig.json'), TSCONFIG);
  symlinkSync(join(apiDir, '..', '..', 'node_modules'), join(dir, 'node_modules'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  let output: string;
  try {
    output = execFileSync(depcruise, ['src', '--config', config, '--output-type', 'json'], {
      cwd: dir,
      encoding: 'utf8',
    });
  } catch (error) {
    output = (error as { stdout: string }).stdout;
  }
  const report = JSON.parse(output) as {
    summary: { violations: { rule: { name: string } }[] };
  };
  return [...new Set(report.summary.violations.map((violation) => violation.rule.name))];
}

afterEach(() => {
  for (const dir of workdirs.splice(0)) {
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  }
});

const stub = 'export const x = 1;\n';
const modulo = (nome: string, camada: string, arquivo = 'a.ts') =>
  `src/modules/${nome}/${camada}/${arquivo}`;

describe('regras de camada da API', () => {
  it('aceita um desenho que respeita todas as regras', () => {
    const violations = cruise({
      [modulo('catalogo', 'domain')]: stub,
      [modulo('catalogo', 'application')]:
        "import { x } from '../domain/a.js';\nimport { z } from 'zod';\nexport const y = [x, z];\n",
      [modulo('catalogo', 'infrastructure')]:
        "import { y } from '../application/a.js';\nexport const w = y;\n",
      [modulo('catalogo', 'http')]:
        "import { y } from '../application/a.js';\nexport const v = y;\n",
      [modulo('mcp', 'application')]:
        "import { y } from '../../catalogo/application/a.js';\nexport const u = y;\n",
      [modulo('mcp', 'http')]: "import { u } from '../application/a.js';\nexport const t = u;\n",
      [modulo('comunidade', 'application')]: stub,
      'src/shared/errors/index.ts': stub,
      'src/shared/context.ts': stub,
      'src/app.ts':
        "import { v } from './modules/catalogo/http/a.js';\nimport { t } from './modules/mcp/http/a.js';\nexport const app = [v, t];\n",
    });
    expect(violations).toEqual([]);
  });

  const cenarios: [string, string, Record<string, string>][] = [
    [
      'domain-is-pure',
      'domain importando Fastify',
      { [modulo('catalogo', 'domain')]: "import 'fastify';\nexport const x = 1;\n" },
    ],
    [
      'domain-no-errors-zod',
      'domain importando o adaptador do zod',
      {
        [modulo('catalogo', 'domain')]:
          "import '../../../shared/errors/zod.js';\nexport const x = 1;\n",
        'src/shared/errors/zod.ts': stub,
      },
    ],
    [
      'application-only-domain-and-shared',
      'application importando a infrastructure',
      {
        [modulo('catalogo', 'application')]:
          "import '../infrastructure/a.js';\nexport const x = 1;\n",
        [modulo('catalogo', 'infrastructure')]: stub,
      },
    ],
    [
      'http-only-application-and-shared',
      'http importando o domain',
      {
        [modulo('catalogo', 'http')]: "import '../domain/a.js';\nexport const x = 1;\n",
        [modulo('catalogo', 'domain')]: stub,
      },
    ],
    [
      'modules-talk-only-through-application',
      'um módulo importando a infrastructure de outro',
      {
        [modulo('comunidade', 'application')]: stub,
        [modulo('mcp', 'application')]:
          "import '../../comunidade/infrastructure/a.js';\nexport const x = 1;\n",
        [modulo('comunidade', 'infrastructure')]: stub,
      },
    ],
    [
      'mcp-only-catalogo-application',
      'mcp importando o domain do catálogo',
      {
        [modulo('mcp', 'application')]:
          "import '../../catalogo/domain/a.js';\nexport const x = 1;\n",
        [modulo('catalogo', 'domain')]: stub,
      },
    ],
    [
      'comunidade-isolated',
      'comunidade importando a application do catálogo',
      {
        [modulo('comunidade', 'application')]:
          "import '../../catalogo/application/a.js';\nexport const x = 1;\n",
        [modulo('catalogo', 'application')]: stub,
      },
    ],
    [
      'catalogo-isolated',
      'catálogo importando o mcp',
      {
        [modulo('catalogo', 'application')]:
          "import '../../mcp/application/a.js';\nexport const x = 1;\n",
        [modulo('mcp', 'application')]: stub,
      },
    ],
    [
      'tests-of-pure-layers-no-infrastructure',
      'teste de application importando a infrastructure',
      {
        [modulo('catalogo', 'application', 'a.test.ts')]:
          "import '../infrastructure/a.js';\nexport const x = 1;\n",
        [modulo('catalogo', 'infrastructure')]: stub,
      },
    ],
    [
      'shared-no-modules',
      'shared importando um módulo',
      {
        'src/shared/a.ts': "import '../modules/catalogo/application/a.js';\nexport const x = 1;\n",
        [modulo('catalogo', 'application')]: stub,
      },
    ],
    [
      'edge-no-modules',
      'a borda global importando um módulo',
      {
        'src/http/a.ts': "import '../modules/catalogo/application/a.js';\nexport const x = 1;\n",
        [modulo('catalogo', 'application')]: stub,
      },
    ],
    [
      'no-unresolvable',
      'import que não resolve',
      { 'src/a.ts': "import './nao-existe.js';\nexport const x = 1;\n" },
    ],
    [
      'no-circular',
      'dependência circular',
      {
        'src/a.ts': "import { b } from './b.js';\nexport const a = b;\n",
        'src/b.ts': "import { a } from './a.js';\nexport const b = a;\n",
      },
    ],
  ];

  it.each(cenarios)('regra %s falha com %s', (rule, _description, files) => {
    expect(cruise(files)).toContain(rule);
  });

  it('o código real da API não tem violações', () => {
    const output = execFileSync(depcruise, ['src', '--config', config, '--output-type', 'json'], {
      cwd: apiDir,
      encoding: 'utf8',
    });
    const report = JSON.parse(output) as { summary: { violations: unknown[] } };
    expect(report.summary.violations).toEqual([]);
  });
});
