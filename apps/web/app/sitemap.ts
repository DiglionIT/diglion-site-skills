import type { MetadataRoute } from 'next';
import { enderecoDoSite } from '@/lib/config/site';
import { buscarItens, listarCategorias, listarKits } from '@/lib/http/catalogo';

export const dynamic = 'force-dynamic';

const ITENS_POR_PAGINA = 100;

async function todosOsIds(): Promise<string[]> {
  const ids: string[] = [];
  for (let pagina = 1; ; pagina += 1) {
    const resultado = await buscarItens({ pagina, por_pagina: ITENS_POR_PAGINA });
    ids.push(...resultado.itens.map((item) => item.id));
    if (resultado.itens.length === 0 || ids.length >= resultado.total) return ids;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categorias, kits, ids] = await Promise.all([
    listarCategorias(),
    listarKits(),
    todosOsIds(),
  ]);
  const caminhos = [
    '/',
    '/kits',
    '/conectar',
    '/privacidade',
    ...categorias.map((categoria) => `/categorias/${categoria.id}`),
    ...kits.map((kit) => `/kits/${kit.id}`),
    ...ids.map((id) => `/itens/${id}`),
  ];
  return caminhos.map((caminho) => ({ url: new URL(caminho, enderecoDoSite).toString() }));
}
