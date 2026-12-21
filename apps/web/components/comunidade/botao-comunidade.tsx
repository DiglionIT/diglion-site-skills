import { ArrowUpRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { comunidadeCopy } from '@/lib/copy/comunidade';

export function BotaoComunidade({
  url,
  variante = 'default',
}: {
  url: string | null;
  variante?: 'default' | 'outline' | 'marca';
}) {
  if (url === null) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonVariants({ variant: variante })}
    >
      {comunidadeCopy.button}
      <ArrowUpRight aria-hidden />
    </a>
  );
}
