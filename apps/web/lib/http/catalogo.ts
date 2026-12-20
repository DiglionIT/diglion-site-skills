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
