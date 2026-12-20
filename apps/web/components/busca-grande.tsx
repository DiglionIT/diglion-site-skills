'use client';

import { Search } from 'lucide-react';
import { abrirBusca } from '@/components/moldura/abrir-busca';
import { inicioCopy } from '@/lib/copy/inicio';

export function BuscaGrande() {
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={abrirBusca}
        className="flex h-15 w-full max-w-2xl items-center gap-3.5 rounded-lg border border-primary/60 bg-card pr-4 pl-5 text-left text-lg text-muted-foreground shadow-sm transition-colors hover:border-primary"
      >
        <Search aria-hidden className="size-5 shrink-0" />
        <span className="truncate">{inicioCopy.searchPlaceholder}</span>
        <kbd className="label-mono ml-auto rounded-sm border border-border px-1.5 text-xs max-sm:hidden">
          /
        </kbd>
      </button>
      <p className="text-sm text-muted-foreground max-sm:hidden">
        {inicioCopy.searchHint}{' '}
        <kbd className="label-mono rounded-sm border border-border px-1.5 text-xs">/</kbd>{' '}
        {inicioCopy.searchHintEnd}
      </p>
    </div>
  );
}
