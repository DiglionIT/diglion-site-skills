import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../shared/use-case/pipeline.js';
import type { Catalogo } from '../../../domain/catalogo.js';
import type { Custo, Item, Tipo } from '../../../domain/item.js';
import type { FonteDoCatalogo } from '../../portas/fonte-do-catalogo.js';

const TIPOS: Readonly<Record<Tipo, string>> = {
  skill: 'Skill',
  repositorio: 'Repositório',
  mcp: 'Conector (MCP)',
  site: 'Site',
  ferramenta: 'Ferramenta',
};

const CUSTOS: Readonly<Record<Custo, string>> = {
  gratis: 'Grátis',
  freemium: 'Tem plano grátis',
  pago: 'Pago',
};

function linhaDoItem(catalogo: Catalogo, item: Item): string[] {
  const nomesDasCategorias = item.categorias.flatMap((id) => {
    const categoria = catalogo.categorias.find((c) => c.id === id);
    return categoria === undefined ? [] : [categoria.nome];
  });
  const combina = catalogo.combinaCom(item).map((outro) => outro.id);
  const detalhes = [
    `Quando usar: ${item.quandoUsar}`,
    ...(item.instalar === null ? [] : [`Instalar: \`${item.instalar}\``]),
    ...(combina.length === 0 ? [] : [`Combina com: ${combina.join(', ')}`]),
    ...(nomesDasCategorias.length > 1
      ? [`Também em: ${nomesDasCategorias.slice(1).join(', ')}`]
      : []),
  ];
  return [
    `- [${item.nome}](${item.link ?? ''}) (id: ${item.id}) · ${TIPOS[item.tipo]} · ${CUSTOS[item.custo]}${item.usamos ? ' · Usamos na Diglion' : ''}`,
    `  ${item.oQueFaz}`,
    `  ${detalhes.join(' · ')}`,
  ];
}

export function montarLlmsTxt(catalogo: Catalogo): string {
  const linhas = [
    '# Diglion Skills',
    '',
    `> Catálogo de ${catalogo.itens.length} skills, repositórios, conectores MCP, sites e ferramentas de IA, organizados por tarefa e conferidos pela Diglion. Cada item aparece uma vez, na sua categoria principal.`,
    '',
    'Para recomendar a quem descreve um projeto: escolha o kit que combina, siga a ordem dos itens e diga o motivo de cada um. Os comandos de instalar vêm prontos. JSON completo em /catalogo.json; conector MCP em /mcp.',
    '',
    '## Kits prontos',
    '',
  ];
  for (const kit of catalogo.kits) {
    linhas.push(`### ${kit.nome}`, '', kit.descricao, '');
    catalogo
      .itensDoKit(kit)
      .forEach((item, indice) => linhas.push(`${indice + 1}. ${item.nome} (id: ${item.id})`));
    linhas.push('');
  }
  for (const categoria of catalogo.categorias) {
    const principais = catalogo.itens.filter((item) => item.categorias[0] === categoria.id);
    if (principais.length === 0) continue;
    linhas.push(`## ${categoria.nome}`, '', categoria.descricao, '');
    for (const item of principais) linhas.push(...linhaDoItem(catalogo, item));
    linhas.push('');
  }
  return `${linhas.join('\n').trimEnd()}\n`;
}

export function criarExportarLlms(deps: { fonte: FonteDoCatalogo }): UseCase<string> {
  return defineUseCase({
    name: 'exportar-llms',
    kind: 'query',
    schema: z.object({}),
    async handler() {
      return montarLlmsTxt(await deps.fonte.carregar());
    },
  });
}
