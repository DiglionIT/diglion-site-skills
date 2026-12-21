import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { CATEGORIA_IDS } from '../../src/modules/catalogo/domain/categoria.js';

const pastas: string[] = [];

export function limparPastas(): void {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true });
}

export function arquivoDeItem(campos: Record<string, string> = {}): string {
  const base: Record<string, string> = {
    nome: 'Impeccable',
    tipo: 'skill',
    categorias: '[design]',
    custo: 'gratis',
    link: 'https://github.com/pbakaus/impeccable',
    instalar: 'npx skills add pbakaus/impeccable',
    usamos: 'true',
    combina: '[]',
    apelidos: '[revisão, auditoria]',
    conferido_em: '2026-11-14',
    ...campos,
  };
  const frente = Object.entries(base)
    .filter(([, valor]) => valor !== '')
    .map(([chave, valor]) => `${chave}: ${valor}`)
    .join('\n');
  return `---\n${frente}\n---\nO que faz: Comandos de design\ne um detector de cara de IA.\n\nQuando usar: Em toda tela antes de entregar.\n`;
}

export interface Conteudo {
  itens: Record<string, string>;
  categorias?: string;
  kits?: string;
  site?: string;
  extras?: Record<string, string>;
}

export function categoriasPadrao(): string {
  const linhas = CATEGORIA_IDS.map(
    (id) => `  - id: ${id}\n    nome: Categoria ${id}\n    descricao: Descrição de ${id}.`,
  );
  return `---\ncategorias:\n${linhas.join('\n')}\n---\n`;
}

export function kitsPadrao(itens: string[] = ['beta', 'alfa']): string {
  return `---\nkits:\n  - id: site\n    nome: Vou criar um site\n    descricao: Do briefing ao ar.\n    itens: [${itens.join(', ')}]\n    sinais: [site, landing]\n---\n`;
}

export function sitePadrao(): string {
  return '---\ncomunidade_url: https://chat.whatsapp.com/exemplo\n---\n';
}

export function criarPasta(conteudo: Conteudo): string {
  const pasta = mkdtempSync(join(tmpdir(), 'skills-conteudo-'));
  pastas.push(pasta);
  const arquivos: Record<string, string> = {
    'categorias.md': conteudo.categorias ?? categoriasPadrao(),
    'kits.md': conteudo.kits ?? kitsPadrao(),
    'site.md': conteudo.site ?? sitePadrao(),
    ...Object.fromEntries(
      Object.entries(conteudo.itens).map(([id, texto]) => [`itens/${id}.md`, texto]),
    ),
    ...conteudo.extras,
  };
  for (const [caminho, texto] of Object.entries(arquivos)) {
    const completo = join(pasta, caminho);
    mkdirSync(dirname(completo), { recursive: true });
    writeFileSync(completo, texto);
  }
  return pasta;
}

export function itensBons(): Record<string, string> {
  return {
    alfa: arquivoDeItem({ nome: 'Alfa', categorias: '[design, conteudo]', combina: '[beta]' }),
    beta: arquivoDeItem({ nome: 'Beta' }),
  };
}
