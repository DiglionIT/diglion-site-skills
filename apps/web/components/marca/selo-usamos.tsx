import { Simbolo } from '@/components/brand/simbolo';
import { itemCopy } from '@/lib/copy/catalogo';
import { cn } from '@/lib/utils';

export function SeloUsamos({ className }: { className?: string }) {
  return (
    <span className={cn('label-marca inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/40 bg-accent-cyan/10 px-2.5 py-1 text-xs text-accent-cyan', className)}>
      <Simbolo className="size-3" />
      {itemCopy.usamos}
    </span>
  );
}
