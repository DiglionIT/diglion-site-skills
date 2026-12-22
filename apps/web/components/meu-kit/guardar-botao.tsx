'use client';

import { Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { meuKitCopy } from '@/lib/copy/catalogo';
import { medir } from '@/lib/metricas/eventos';
import { useMeuKit } from '@/lib/meu-kit/use-meu-kit';

export function GuardarBotao({ id, nome }: { id: string; nome: string }) {
  const meuKit = useMeuKit();
  const guardado = meuKit.tem(id);
  return (
    <Button
      type="button"
      variant="outline"
      className={cn(
        'rounded-full px-5 transition-colors',
        guardado &&
          'border-primary bg-primary text-primary-foreground hover:border-primary-hover hover:bg-primary-hover [&_svg]:text-cyan-on-navy',
      )}
      aria-pressed={guardado}
      aria-label={`${guardado ? meuKitCopy.saved : meuKitCopy.save}: ${nome}`}
      onClick={() => {
        if (!guardado) medir({ evento: 'guardar', origem: 'item', alvo: id });
        meuKit.alternar(id);
      }}
    >
      {guardado ? <Check aria-hidden /> : <Plus aria-hidden />}
      {guardado ? meuKitCopy.saved : meuKitCopy.save}
    </Button>
  );
}
