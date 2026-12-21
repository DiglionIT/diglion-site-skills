import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA = fileURLToPath(new URL('../conteudo/itens/', import.meta.url));
const RELATORIO = fileURLToPath(new URL('../docs/lancamento/comandos.md', import.meta.url));
const ESPERA_LISTAR_MS = 120_000;
const ESPERA_INSTALAR_MS = 300_000;
const PADRAO_DO_COMANDO = /^npx skills add ([\w.-]+\/[\w.-]+)\s*$/;
const PASTAS_DE_INSTALACAO = [join('.claude', 'skills'), join('.agents', 'skills')];

type Veredito = 'ok' | 'falhou' | 'nada-instalado' | 'fora-do-padrao';

interface Passo {
  codigo: number | null;
  segundos: number;
  fim: string;
}

interface Resultado {
  id: string;
  comando: string;
  veredito: Veredito;
  listar: Passo | null;
  instalar: Passo | null;
  instaladas: number;
}

function versaoDoNodeServe(): boolean {
  const [maior = 0, menor = 0] = process.versions.node.split('.').map(Number);
  return maior > 22 || (maior === 22 && menor >= 20);
}

function valorDe(texto: string, chave: string): string | null {
  const achado = texto.match(new RegExp(`^${chave}:[ \\t]*(.*)$`, 'm'));
  const bruto = achado?.[1]?.trim() ?? '';
  return bruto === '' ? null : bruto.replace(/^"(.*)"$/, '$1');
}

async function lerComandos(): Promise<{ id: string; comando: string }[]> {
  const nomes = (await readdir(PASTA)).filter((nome) => nome.endsWith('.md')).sort();
  const porComando = new Map<string, string[]>();
  for (const nome of nomes) {
    const comando = valorDe(await readFile(join(PASTA, nome), 'utf8'), 'instalar');
    if (comando === null) continue;
    porComando.set(comando, [...(porComando.get(comando) ?? []), nome.slice(0, -3)]);
  }
  return [...porComando].map(([comando, ids]) => ({ id: ids.join(', '), comando }));
}

function rodar(argumentos: string[], pasta: string, espera: number): Passo {
  const inicio = Date.now();
  const resposta = spawnSync('npx', ['--yes', 'skills', 'add', ...argumentos], {
    cwd: pasta,
    encoding: 'utf8',
    timeout: espera,
    env: { ...process.env, CI: '1', NO_COLOR: '1' },
  });
  const saida = `${resposta.stdout ?? ''}\n${resposta.stderr ?? ''}`
    .split('\n')
    .map((linha) => linha.trim())
    .filter((linha) => linha !== '');
  const fim = resposta.error ? resposta.error.message : saida.slice(-3).join(' | ');
  return {
    codigo: resposta.status,
    segundos: Math.round((Date.now() - inicio) / 1000),
    fim: fim.replaceAll('|', '/').slice(0, 300),
  };
}

async function contarInstaladas(pasta: string): Promise<number> {
  for (const relativa of PASTAS_DE_INSTALACAO) {
    const nomes = await readdir(join(pasta, relativa)).catch(() => []);
    if (nomes.length > 0) return nomes.length;
  }
  return 0;
}

async function conferir(id: string, comando: string): Promise<Resultado> {
  const repositorio = PADRAO_DO_COMANDO.exec(comando)?.[1];
  if (repositorio === undefined) {
    return { id, comando, veredito: 'fora-do-padrao', listar: null, instalar: null, instaladas: 0 };
  }
  const pasta = await mkdtemp(join(tmpdir(), 'conferir-comando-'));
  try {
    const listar = rodar([repositorio, '--list'], pasta, ESPERA_LISTAR_MS);
    if (listar.codigo !== 0) {
      return { id, comando, veredito: 'falhou', listar, instalar: null, instaladas: 0 };
    }
    const instalar = rodar(
      [repositorio, '--skill', '*', '-a', 'claude-code', '-y'],
      pasta,
      ESPERA_INSTALAR_MS,
    );
    const instaladas = await contarInstaladas(pasta);
    const veredito: Veredito =
      instalar.codigo !== 0 ? 'falhou' : instaladas === 0 ? 'nada-instalado' : 'ok';
    return { id, comando, veredito, listar, instalar, instaladas };
  } finally {
    await rm(pasta, { recursive: true, force: true });
  }
}

function relatorio(resultados: Resultado[]): string {
  const passou = (passo: Passo | null): string =>
    passo === null
      ? '-'
      : passo.codigo === 0
        ? `ok (${passo.segundos}s)`
        : `erro ${passo.codigo ?? 'sem código'}`;
  const linhas = resultados.map((r) => {
    const detalhe =
      r.veredito === 'ok'
        ? ''
        : r.veredito === 'nada-instalado'
          ? 'rodou sem erro, mas nenhuma skill apareceu na pasta'
          : ((r.instalar ?? r.listar)?.fim ?? 'comando fora do padrão');
    return `| ${r.id} | \`${r.comando}\` | ${passou(r.listar)} | ${passou(r.instalar)} | ${r.instaladas} | **${r.veredito}** | ${detalhe} |`;
  });
  const falhas = resultados.filter((r) => r.veredito !== 'ok').length;
  return [
    '# Conferência dos comandos de instalação',
    '',
    `Gerado em ${new Date().toISOString()} com Node ${process.versions.node}. ${resultados.length - falhas} de ${resultados.length} comandos ok.`,
    '',
    '| Item | Comando | Listar | Instalar | Skills instaladas | Resultado | Detalhe |',
    '|---|---|---|---|---|---|---|',
    ...linhas,
    '',
  ].join('\n');
}

async function principal(): Promise<void> {
  if (!versaoDoNodeServe()) {
    console.error(
      `A ferramenta skills pede Node 22.20 ou mais; este é o ${process.versions.node}.`,
    );
    process.exit(2);
  }
  const comandos = await lerComandos();
  console.log(`Conferindo ${comandos.length} comandos, um por vez, em pastas temporárias.`);
  const resultados: Resultado[] = [];
  for (const { id, comando } of comandos) {
    const resultado = await conferir(id, comando);
    resultados.push(resultado);
    console.log(
      `${resultado.veredito.padEnd(15)} ${id}  (${resultados.length}/${comandos.length})`,
    );
  }
  await mkdir(dirname(RELATORIO), { recursive: true });
  await writeFile(RELATORIO, relatorio(resultados));
  const falhas = resultados.filter((r) => r.veredito !== 'ok');
  console.log(`\nRelatório em docs/lancamento/comandos.md. Falhas: ${falhas.length}.`);
  if (falhas.length > 0) process.exit(1);
}

await principal();
