import { CATEGORIA_IDS, conferirCategoria, type Categoria, type CategoriaId } from './categoria.js';
import {
  CatalogoInvalido,
  type Bruto,
  type ProblemaDeConferencia,
  type Resultado,
} from './conferencia.js';
import {
  conferirItem,
  diasDesdeConferencia,
  estaVencido,
  type Item,
  type ItemVencido,
} from './item.js';
import { conferirKit, type Kit } from './kit.js';
import { conferirSite, type ConfigDoSite } from './site.js';

export interface DadosBrutos {
  readonly categorias: readonly Bruto[];
  readonly itens: readonly Bruto[];
  readonly kits: readonly Bruto[];
  readonly site: Bruto;
}

export interface CategoriaComTotal {
  readonly categoria: Categoria;
  readonly total: number;
}

function coletar<T>(
  brutos: readonly Bruto[],
  conferir: (bruto: Bruto) => Resultado<T>,
  problemas: ProblemaDeConferencia[],
): { bruto: Bruto; valor: T }[] {
  const aceitos: { bruto: Bruto; valor: T }[] = [];
  for (const bruto of brutos) {
    const resultado = conferir(bruto);
    if (resultado.ok) aceitos.push({ bruto, valor: resultado.valor });
    else problemas.push(...resultado.problemas);
  }
  return aceitos;
}

function repetidos(
  origem: string,
  ids: readonly { id: string; origem: string }[],
): ProblemaDeConferencia[] {
  const vistos = new Map<string, string>();
  const problemas: ProblemaDeConferencia[] = [];
  for (const entrada of ids) {
    if (vistos.has(entrada.id)) {
      problemas.push({
        origem: entrada.origem,
        campo: 'id',
        mensagem: `${origem} repetido, já existe em ${vistos.get(entrada.id)}`,
      });
    } else {
      vistos.set(entrada.id, entrada.origem);
    }
  }
  return problemas;
}

export class Catalogo {
  readonly avisosDeVencimento: readonly ItemVencido[];
  readonly site: ConfigDoSite;
  readonly escondidos: readonly Item[];
  readonly kits: readonly Kit[];
  readonly categorias: readonly Categoria[];
  readonly itens: readonly Item[];

  private readonly itensPorId: ReadonlyMap<string, Item>;
  private readonly kitsPorId: ReadonlyMap<string, Kit>;

  private constructor(partes: {
    categorias: readonly Categoria[];
    itens: readonly Item[];
    kits: readonly Kit[];
    site: ConfigDoSite;
    avisos: readonly ItemVencido[];
  }) {
    this.categorias = partes.categorias;
    this.site = partes.site;
    this.avisosDeVencimento = partes.avisos;
    this.itens = partes.itens.filter((item) => !item.emConferencia);
    this.escondidos = partes.itens.filter((item) => item.emConferencia);
    this.itensPorId = new Map(this.itens.map((item) => [item.id, item]));
    this.kits = partes.kits.filter((kit) => kit.itens.some((id) => this.itensPorId.has(id)));
    this.kitsPorId = new Map(this.kits.map((kit) => [kit.id, kit]));
  }

  static montar(dados: DadosBrutos, hoje: Date): Catalogo {
    const problemas: ProblemaDeConferencia[] = [];

    const categorias = coletar(dados.categorias, conferirCategoria, problemas);
    problemas.push(
      ...repetidos(
        'categoria',
        categorias.map((c) => ({ id: c.valor.id, origem: c.bruto.origem })),
      ),
    );
    const idsDeCategoria = new Set(categorias.map((c) => c.valor.id));
    for (const id of CATEGORIA_IDS) {
      if (!idsDeCategoria.has(id) && dados.categorias.length > 0) {
        problemas.push({
          origem: 'categorias',
          campo: id,
          mensagem: 'categoria prevista não encontrada',
        });
      }
    }
    if (dados.categorias.length === 0) {
      problemas.push({
        origem: 'categorias',
        campo: 'categorias',
        mensagem: 'nenhuma categoria encontrada',
      });
    }

    const itens = coletar(dados.itens, (bruto) => conferirItem(bruto, hoje), problemas);
    problemas.push(
      ...repetidos(
        'item',
        itens.map((i) => ({ id: i.valor.id, origem: i.bruto.origem })),
      ),
    );
    const idsDeItem = new Set(itens.map((i) => i.valor.id));
    const origemDoItem = new Map(itens.map((i) => [i.valor.id, i.bruto.origem]));
    for (const { bruto, valor } of itens) {
      for (const outro of valor.combina) {
        if (!idsDeItem.has(outro)) {
          problemas.push({
            origem: bruto.origem,
            campo: 'combina',
            mensagem: `aponta para um item que não existe: ${outro}`,
          });
        }
      }
    }

    const kits = coletar(dados.kits, conferirKit, problemas);
    problemas.push(
      ...repetidos(
        'kit',
        kits.map((k) => ({ id: k.valor.id, origem: k.bruto.origem })),
      ),
    );
    for (const { bruto, valor } of kits) {
      for (const itemId of valor.itens) {
        if (!idsDeItem.has(itemId)) {
          problemas.push({
            origem: bruto.origem,
            campo: 'itens',
            mensagem: `aponta para um item que não existe: ${itemId}`,
          });
        }
      }
    }
    if (dados.kits.length === 0) {
      problemas.push({ origem: 'kits', campo: 'kits', mensagem: 'nenhum kit encontrado' });
    }

    const site = conferirSite(dados.site);
    if (!site.ok) problemas.push(...site.problemas);

    if (problemas.length > 0 || !site.ok) throw new CatalogoInvalido(problemas);

    const valores = itens.map((i) => i.valor);
    const avisos = valores
      .filter((item) => estaVencido(item, hoje))
      .map((item) => ({
        itemId: item.id,
        origem: origemDoItem.get(item.id) ?? item.id,
        conferidoEm: item.conferidoEm,
        dias: diasDesdeConferencia(item, hoje),
      }));

    return new Catalogo({
      categorias: categorias.map((c) => c.valor),
      itens: valores,
      kits: kits.map((k) => k.valor),
      site: site.valor,
      avisos,
    });
  }

  item(id: string): Item | undefined {
    return this.itensPorId.get(id);
  }

  kit(id: string): Kit | undefined {
    return this.kitsPorId.get(id);
  }

  itensDaCategoria(id: CategoriaId): readonly Item[] {
    return this.itens.filter((item) => item.categorias.includes(id));
  }

  categoriasComTotal(): readonly CategoriaComTotal[] {
    return this.categorias.map((categoria) => ({
      categoria,
      total: this.itensDaCategoria(categoria.id).length,
    }));
  }

  itensDoKit(kit: Kit): readonly Item[] {
    return kit.itens.flatMap((id) => this.itensPorId.get(id) ?? []);
  }

  kitsDoItem(id: string): readonly Kit[] {
    return this.kits.filter((kit) => kit.itens.includes(id));
  }

  combinaCom(item: Item): readonly Item[] {
    return item.combina.flatMap((id) => this.itensPorId.get(id) ?? []);
  }
}
