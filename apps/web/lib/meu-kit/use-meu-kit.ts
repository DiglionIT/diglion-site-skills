'use client';

import { useSyncExternalStore } from 'react';
import {
  assinar,
  guardar,
  instantaneo,
  instantaneoDoServidor,
  limpar,
  tirar,
} from './armazenamento';

export function useMeuKit() {
  const ids = useSyncExternalStore(assinar, instantaneo, instantaneoDoServidor);
  return {
    ids,
    tem: (id: string) => ids.includes(id),
    guardar,
    tirar,
    limpar,
    alternar: (id: string) => (ids.includes(id) ? tirar(id) : guardar([id])),
  };
}
