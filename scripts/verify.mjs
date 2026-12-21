import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tailLines = 40;

function run(command, args) {
  return spawnSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, FORCE_COLOR: '0', CI: 'true' },
  });
}

function version(command, args = ['--version']) {
  const result = run(command, args);
  if (result.error || result.status !== 0) return null;
  return result.stdout.trim().split('\n')[0] ?? '';
}

function installed(command) {
  return version(command) !== null;
}

const npmSteps = [
  ['lint', 'lint'],
  ['tipos', 'typecheck'],
  ['testes unitários', 'test:unit'],
  ['testes de integração', 'test:int'],
  ['arquitetura', 'test:arch'],
  ['ponta a ponta', 'test:e2e'],
  ['contrato', 'contract:check'],
  ['specs', 'harness:check'],
  ['build', 'build'],
  ['código morto (knip)', 'knip'],
  ['design (impeccable)', 'design:check'],
];

const steps = npmSteps.map(([name, script]) => ({
  name,
  command: 'npm',
  args: ['run', script, '--silent'],
}));

steps.push(
  {
    name: 'segredos (gitleaks)',
    command: 'gitleaks',
    args: ['detect', '--no-banner', '--redact', '--source', '.'],
    optional: true,
  },
  {
    name: 'análise estática (semgrep)',
    command: 'semgrep',
    args: [
      'scan',
      '--config',
      'auto',
      '--error',
      '--quiet',
      '--metrics',
      'off',
      'apps',
      'packages',
      'scripts',
    ],
    optional: true,
  },
);

function checkNode() {
  const expected = readFileSync(resolve(root, '.nvmrc'), 'utf8').trim();
  const current = process.versions.node.split('.')[0];
  if (current !== expected.split('.')[0]) {
    console.warn(
      `aviso: Node ${process.versions.node} em uso; o projeto fixa a versão ${expected} (.nvmrc)`,
    );
  }
}

function printVersions() {
  const pinned = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).devDependencies;
  const tools = [`node ${process.versions.node}`, `npm ${version('npm')}`];
  for (const name of ['knip', 'impeccable']) tools.push(`${name} ${pinned[name]}`);
  for (const [name, args] of [
    ['gitleaks', ['version']],
    ['semgrep', ['--version']],
  ]) {
    const found = version(name, args);
    tools.push(found === null ? `${name} (não instalado)` : `${name} ${found}`);
  }
  console.log(`ferramentas: ${tools.join(' · ')}`);
}

checkNode();
printVersions();

const failures = [];
const started = Date.now();

for (const step of steps) {
  if (step.optional && !installed(step.command)) {
    console.log(`- ${step.name}: pulado, ferramenta não instalada`);
    continue;
  }
  const t0 = Date.now();
  const result = run(step.command, step.args);
  const seconds = ((Date.now() - t0) / 1000).toFixed(1);
  if (result.status === 0) {
    console.log(`✔ ${step.name} (${seconds}s)`);
    continue;
  }
  console.log(`✗ ${step.name} (${seconds}s)`);
  const output = `${result.stdout}${result.stderr}`.trimEnd().split('\n').slice(-tailLines);
  console.log(output.join('\n'));
  failures.push(step.name);
  break;
}

const total = ((Date.now() - started) / 1000).toFixed(1);
if (failures.length > 0) {
  console.error(`\nverify falhou em: ${failures.join(', ')} (${total}s)`);
  process.exit(1);
}
console.log(`\nverify verde (${total}s)`);
