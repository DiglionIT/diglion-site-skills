import type { ReactNode } from 'react';
import { Simbolo } from '@/components/brand/simbolo';
import { cn } from '@/lib/utils';

type Tom = 'padrao' | 'navy';

const CORES: Record<Tom, { texto: string; linha: string }> = {
  padrao: { texto: 'text-accent-cyan', linha: 'from-accent-cyan/70' },
  navy: { texto: 'text-cyan-on-navy', linha: 'from-cyan-on-navy/70' },
};

export function RotuloDeSecao({
  children,
  tom = 'padrao',
  className,
}: {
  children: ReactNode;
  tom?: Tom;
  className?: string;
}) {
  const cores = CORES[tom];
  return (
    <p className={cn('flex items-center gap-3', className)}>
      <Simbolo className="size-5 shrink-0" />
      <span className={cn('label-mono text-sm font-semibold tracking-widest', cores.texto)}>
        {children}
      </span>
      <span aria-hidden className={cn('h-px w-24 bg-gradient-to-r to-transparent max-sm:hidden', cores.linha)} />
    </p>
  );
}
