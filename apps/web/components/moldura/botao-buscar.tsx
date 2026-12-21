'use client';

import { Search } from 'lucide-react';
import { moldura } from '@/lib/copy/moldura';
import { abrirBusca } from './abrir-busca';

export function BotaoBuscar() {
  return (
    <button
      type="button"
      onClick={abrirBusca}
      className="flex h-10 items-center gap-2.5 rounded-full border border-border-strong bg-transparent pr-2.5 pl-3.5 text-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground xl:min-w-56"
    >
      <Search aria-hidden className="size-4" />
      <span className="max-xl:sr-only">{moldura.search}</span>
      <kbd className="label-mono ml-auto rounded-sm border border-border px-1.5 text-xs max-xl:hidden">
        /
      </kbd>
    </button>
  );
}
