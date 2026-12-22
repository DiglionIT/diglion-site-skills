import { spawnSync } from 'node:child_process';
import { chmod, cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const GRUPO = 'https://chat.whatsapp.com/convite-de-teste';
const API_PORTA = '4200';
const WEB_PORTA = '3200';

const pasta = await mkdtemp(join(tmpdir(), 'jornadas-conteudo-'));
await chmod(pasta, 0o755);
await cp(join(raiz, 'conteudo'), pasta, { recursive: true });
const site = join(pasta, 'site.md');
const original = await readFile(site, 'utf8');
await writeFile(site, original.replace(/^comunidade_url:.*$/m, `comunidade_url: ${GRUPO}`));

const ambiente = {
  ...process.env,
  COMPOSE_PROJECT_NAME: 'skills-jornadas',
  CONTEUDO_DIR_HOST: pasta,
  API_PORTA,
  WEB_PORTA,
  LOG_LEVEL: 'warn',
  RATE_LIMIT_MAX: '100000',
  MCP_RATE_LIMIT_MAX: '100000',
  JORNADAS_API: `http://127.0.0.1:${API_PORTA}`,
  JORNADAS_WEB: `http://127.0.0.1:${WEB_PORTA}`,
};

const rodar = (comando, argumentos, cwd) =>
  spawnSync(comando, argumentos, { cwd, env: ambiente, stdio: 'inherit' }).status ?? 1;

let codigo = rodar('docker', ['compose', 'up', '-d', '--build', '--wait'], raiz);
if (codigo === 0) {
  codigo = rodar(
    'npx',
    ['playwright', 'test', '-c', 'playwright.jornadas.config.ts'],
    join(raiz, 'apps/web'),
  );
}
rodar('docker', ['compose', 'down', '--volumes', '--remove-orphans'], raiz);
await rm(pasta, { recursive: true, force: true });
process.exit(codigo);
