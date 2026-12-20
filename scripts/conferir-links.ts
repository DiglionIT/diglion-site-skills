import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA = fileURLToPath(new URL('../conteudo/itens/', import.meta.url));
const ESPERA_MAXIMA_MS = 20_000;
const SIMULTANEOS = 4;
const AGENTE = 'diglion-skills-conferencia/1.0';
const PADRAO_DO_COMANDO = /^npx skills add ([\w.-]+\/[\w.-]+)\s*$/;
const SEM_CONCLUSAO = new Set([401, 403, 405, 429]);

type Veredito = 'ok' | 'quebrado' | 'sem-conclusao';

interface Item {
  id: string;
  arquivo: string;
  texto: string;
  link: string | null;
  instalar: string | null;
}

interface Resultado {
  item: Item;
  veredito: Veredito;
  detalhe: string;
}

function valorDe(texto: string, chave: string): string | null {
  const achado = texto.match(new RegExp(`^${chave}:[ \\t]*(.*)$`, 'm'));
  if (achado === null) return null;
  const bruto = achado[1]?.trim() ?? '';
  if (bruto === '') return null;
  return bruto.replace(/^"(.*)"$/, '$1');
}

async function lerItens(): Promise<Item[]> {
  const nomes = (await readdir(PASTA)).filter((nome) => nome.endsWith('.md')).sort();
  return Promise.all(
    nomes.map(async (nome) => {
      const arquivo = join(PASTA, nome);
      const texto = await readFile(arquivo, 'utf8');
      return {
        id: nome.slice(0, -3),
        arquivo,
        texto,
        link: valorDe(texto, 'link'),
        instalar: valorDe(texto, 'instalar'),
      };
    }),
  );
}

async function pedir(url: string, metodo: 'HEAD' | 'GET'): Promise<Response> {
  return fetch(url, {
    method: metodo,
    redirect: 'follow',
    headers: { 'user-agent': AGENTE, accept: 'text/html,*/*' },
    signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
  });
}

async function verificar(url: string): Promise<{ veredito: Veredito; detalhe: string }> {
  try {
    let resposta = await pedir(url, 'HEAD');
    if (!resposta.ok) resposta = await pedir(url, 'GET');
    if (resposta.ok) return { veredito: 'ok', detalhe: String(resposta.status) };
    if (SEM_CONCLUSAO.has(resposta.status)) {
      return {
        veredito: 'sem-conclusao',
        detalhe: `${resposta.status} (o site recusa robô; abrir à mão)`,
      };
    }
    return { veredito: 'quebrado', detalhe: String(resposta.status) };
  } catch (erro) {
    const motivo =
      erro instanceof Error
        ? erro.cause instanceof Error
          ? erro.cause.message
          : erro.message
        : 'erro';
    return { veredito: 'sem-conclusao', detalhe: `sem resposta: ${motivo}` };
  }
}

async function emParalelo<T, R>(lista: T[], trabalho: (valor: T) => Promise<R>): Promise<R[]> {
  const saidas: R[] = new Array(lista.length);
  let proximo = 0;
  await Promise.all(
    Array.from({ length: SIMULTANEOS }, async () => {
      while (proximo < lista.length) {
        const indice = proximo++;
        saidas[indice] = await trabalho(lista[indice] as T);
      }
    }),
  );
  return saidas;
}

function hoje(): string {
  const agora = new Date();
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${dois(agora.getMonth() + 1)}-${dois(agora.getDate())}`;
}

async function conferirLinks(itens: Item[], atualizar: boolean): Promise<number> {
  const comLink = itens.filter((item) => item.link !== null);
  const semLink = itens.filter((item) => item.link === null);
  const resultados: Resultado[] = await emParalelo(comLink, async (item) => {
    const { veredito, detalhe } = await verificar(item.link as string);
    return { item, veredito, detalhe };
  });

  const por = (veredito: Veredito) => resultados.filter((r) => r.veredito === veredito);
  console.log(
    `Links: ${por('ok').length} ok, ${por('quebrado').length} quebrados, ${por('sem-conclusao').length} sem conclusão`,
  );
  for (const r of por('quebrado'))
    console.log(`  QUEBRADO       ${r.item.id}  ${r.item.link}  ${r.detalhe}`);
  for (const r of por('sem-conclusao'))
    console.log(`  SEM CONCLUSÃO  ${r.item.id}  ${r.item.link}  ${r.detalhe}`);
  for (const item of semLink)
    console.log(`  EM CONFERÊNCIA ${item.id}  (sem link https; fora de todas as rotas)`);

  if (atualizar) {
    const data = hoje();
    for (const { item } of por('ok')) {
      const novo = item.texto.replace(/^conferido_em:.*$/m, `conferido_em: ${data}`);
      if (novo !== item.texto) await writeFile(item.arquivo, novo);
    }
    console.log(`conferido_em de ${por('ok').length} itens atualizado para ${data}`);
  }
  return por('quebrado').length;
}

async function conferirComandos(itens: Item[]): Promise<number> {
  const comComando = itens.filter((item) => item.instalar !== null);
  const repositorios = new Map<string, string[]>();
  const manuais: Item[] = [];
  for (const item of comComando) {
    const repositorio = item.instalar?.match(PADRAO_DO_COMANDO)?.[1];
    if (repositorio === undefined) manuais.push(item);
    else repositorios.set(repositorio, [...(repositorios.get(repositorio) ?? []), item.id]);
  }
  const resultados = await emParalelo([...repositorios.entries()], async ([repositorio, ids]) => ({
    repositorio,
    ids,
    ...(await verificar(`https://github.com/${repositorio}`)),
  }));
  const quebrados = resultados.filter((r) => r.veredito === 'quebrado');
  console.log(`Comandos: ${comComando.length} itens, ${repositorios.size} repositórios distintos`);
  console.log(
    '  Aqui só se confere que o repositório do comando existe; rodar o comando numa máquina limpa é passo manual.',
  );
  for (const r of resultados.filter((x) => x.veredito !== 'ok')) {
    console.log(
      `  ${r.veredito === 'quebrado' ? 'QUEBRADO' : 'SEM CONCLUSÃO'}  ${r.ids.join(', ')}  ${r.repositorio}  ${r.detalhe}`,
    );
  }
  for (const item of manuais) console.log(`  MANUAL  ${item.id}  ${item.instalar}`);
  return quebrados.length;
}

const argumentos = new Set(process.argv.slice(2));
const itens = await lerItens();
let falhas = await conferirLinks(itens, argumentos.has('--atualizar'));
if (argumentos.has('--comandos')) falhas += await conferirComandos(itens);
process.exitCode = falhas > 0 ? 1 : 0;
