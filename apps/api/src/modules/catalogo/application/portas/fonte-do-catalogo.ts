import type { Catalogo } from '../../domain/catalogo.js';

export interface FonteDoCatalogo {
  carregar(): Promise<Catalogo>;
}
