import type { components } from '@skills/contract';
import { api } from './client';
import { lerOuFalhar } from './erro-da-api';

export type Categoria = components['schemas']['Categoria'];
export type KitResumo = components['schemas']['KitResumo'];

export async function listarCategorias(): Promise<Categoria[]> {
  return lerOuFalhar(await api.GET('/v1/categorias')).categorias;
}

export async function listarKits(): Promise<KitResumo[]> {
  return lerOuFalhar(await api.GET('/v1/kits')).kits;
}

export type ItemResumo = components['schemas']['ItemResumo'];
export type Tipo = components['schemas']['Tipo'];
export type Custo = components['schemas']['Custo'];
export type CategoriaId = components['schemas']['CategoriaId'];

export interface FiltrosDeItens {
  busca?: string;
  tipo?: Tipo;
  custo?: Custo;
  usamos?: boolean;
  categoria?: CategoriaId;
  pagina?: number;
  por_pagina?: number;
}

export async function buscarItens(filtros: FiltrosDeItens) {
  return lerOuFalhar(await api.GET('/v1/itens', { params: { query: filtros } }));
}

export type ItemDetalhado = components['schemas']['Item'];

export async function detalharItem(id: string): Promise<ItemDetalhado | null> {
  const resposta = await api.GET('/v1/itens/{id}', { params: { path: { id } } });
  if (resposta.response.status === 404) return null;
  return lerOuFalhar(resposta);
}

export type KitAberto = components['schemas']['Kit'];

export async function abrirKit(id: string): Promise<KitAberto | null> {
  const resposta = await api.GET('/v1/kits/{id}', { params: { path: { id } } });
  if (resposta.response.status === 404) return null;
  return lerOuFalhar(resposta);
}

export async function lerLinkDaComunidade(): Promise<string | null> {
  try {
    const resposta = await api.GET('/v1/site');
    return resposta.data?.comunidade_url ?? null;
  } catch {
    return null;
  }
}
