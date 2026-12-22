import { ArrowUpRight } from 'lucide-react';
import { LinkMedido } from '@/components/metricas/link-medido';
import { buttonVariants } from '@/components/ui/button';
import { comunidadeCopy } from '@/lib/copy/comunidade';

export function BotaoComunidade({
  url,
  variante = 'default',
  origem,
}: {
  url: string | null;
  variante?: 'default' | 'outline' | 'marca';
  origem: 'convite' | 'caixa';
}) {
  if (url === null) return null;
  return (
    <LinkMedido
      medicao={{ evento: 'entrar_comunidade', origem }}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonVariants({ variant: variante })}
    >
      {comunidadeCopy.button}
      <ArrowUpRight aria-hidden />
    </LinkMedido>
  );
}
