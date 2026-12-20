import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import matter from 'gray-matter';
import type { FonteDoCatalogo } from '../application/portas/fonte-do-catalogo.js';
import { Catalogo } from '../domain/catalogo.js';
import { CatalogoInvalido, type Bruto, type ProblemaDeConferencia } from '../domain/conferencia.js';

const RAIZ = 'conteudo';
const ROTULOS = { o_que_faz: 'O que faz:', quando_usar: 'Quando usar:' } as const;

const SEM_CODIGO = () => {
  throw new Error('front matter executável não é permitido');
};

export interface OpcoesDaFonteEmArquivos {
  readonly pasta: string;
  readonly hoje?: () => Date;
}

interface Arquivo {
  readonly dados: Record<string, unknown>;
  readonly corpo: string;
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function secoesDoCorpo(corpo: string): Record<string, string> {
  const campos: Record<string, string> = {};
  for (const paragrafo of corpo.split(/\n\s*\n/)) {
    const texto = paragrafo.trim();
    for (const [campo, rotulo] of Object.entries(ROTULOS)) {
      if (texto.startsWith(rotulo))
        campos[campo] = texto.slice(rotulo.length).replace(/\s+/g, ' ').trim();
    }
  }
  return campos;
}

export class FonteEmArquivos implements FonteDoCatalogo {
  private catalogo: Promise<Catalogo> | null = null;

  constructor(private readonly opcoes: OpcoesDaFonteEmArquivos) {}

  carregar(): Promise<Catalogo> {
    if (this.catalogo === null) {
      const carregando = this.ler();
      this.catalogo = carregando;
      carregando.catch(() => {
        if (this.catalogo === carregando) this.catalogo = null;
      });
    }
    return this.catalogo;
  }

  private async ler(): Promise<Catalogo> {
    const problemas: ProblemaDeConferencia[] = [];

    const itens: Bruto[] = [];
    const pastaDeItens = join(this.opcoes.pasta, 'itens');
    const nomes = await readdir(pastaDeItens).catch(() => null);
    if (nomes === null) {
      problemas.push({ origem: `${RAIZ}/itens`, campo: 'pasta', mensagem: 'pasta não encontrada' });
    }
    for (const nome of (nomes ?? []).filter((arquivo) => arquivo.endsWith('.md')).sort()) {
      const origem = `${RAIZ}/itens/${nome}`;
      const arquivo = await this.lerArquivo(join(pastaDeItens, nome), origem, problemas);
      if (arquivo === null) continue;
      itens.push({
        origem,
        id: nome.slice(0, -'.md'.length),
        campos: { ...arquivo.dados, ...secoesDoCorpo(arquivo.corpo) },
      });
    }

    const categorias = await this.lerLista('categorias', problemas);
    const kits = await this.lerLista('kits', problemas);
    const siteArquivo = await this.lerArquivo(
      join(this.opcoes.pasta, 'site.md'),
      `${RAIZ}/site.md`,
      problemas,
    );

    if (problemas.length > 0 || siteArquivo === null) throw new CatalogoInvalido(problemas);

    return Catalogo.montar(
      {
        categorias,
        itens,
        kits,
        site: { origem: `${RAIZ}/site.md`, id: 'site', campos: siteArquivo.dados },
      },
      (this.opcoes.hoje ?? (() => new Date()))(),
    );
  }

  private async lerLista(
    chave: 'categorias' | 'kits',
    problemas: ProblemaDeConferencia[],
  ): Promise<Bruto[]> {
    const origem = `${RAIZ}/${chave}.md`;
    const arquivo = await this.lerArquivo(
      join(this.opcoes.pasta, `${chave}.md`),
      origem,
      problemas,
    );
    if (arquivo === null) return [];
    const lista = arquivo.dados[chave];
    if (!Array.isArray(lista)) {
      problemas.push({ origem, campo: chave, mensagem: 'deve ser uma lista' });
      return [];
    }
    const brutos: Bruto[] = [];
    lista.forEach((entrada: unknown, indice) => {
      if (!ehObjeto(entrada)) {
        problemas.push({ origem, campo: `${chave}[${indice}]`, mensagem: 'deve ser um objeto' });
        return;
      }
      const { id, ...campos } = entrada;
      brutos.push({
        origem: `${origem}#${typeof id === 'string' ? id : indice}`,
        id: typeof id === 'string' ? id : '',
        campos,
      });
    });
    return brutos;
  }

  private async lerArquivo(
    caminho: string,
    origem: string,
    problemas: ProblemaDeConferencia[],
  ): Promise<Arquivo | null> {
    let texto: string;
    try {
      texto = await readFile(caminho, 'utf8');
    } catch {
      problemas.push({ origem, campo: 'arquivo', mensagem: 'arquivo não encontrado' });
      return null;
    }
    try {
      const { data, content } = matter(texto, {
        engines: { js: SEM_CODIGO, javascript: SEM_CODIGO },
      });
      return { dados: data, corpo: content };
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message.split('\n')[0] : 'erro desconhecido';
      problemas.push({
        origem,
        campo: 'front matter',
        mensagem: `não foi possível ler: ${motivo}`,
      });
      return null;
    }
  }
}
