'use client';

import { Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { meuKitCopy } from '@/lib/copy/catalogo';
import { useMeuKit } from '@/lib/meu-kit/use-meu-kit';

export function GuardarBotao({ id, nome }: { id: string; nome: string }) {
  const meuKit = useMeuKit();
  const guardado = meuKit.tem(id);
  return (
    <Button
      type="button"
      variant="outline"
      className="rounded-full px-5"
      aria-pressed={guardado}
      aria-label={`${guardado ? meuKitCopy.saved : meuKitCopy.save}: ${nome}`}
      onClick={() => meuKit.alternar(id)}
    >
      {guardado ? <Check aria-hidden /> : <Plus aria-hidden />}
      {guardado ? meuKitCopy.saved : meuKitCopy.save}
    </Button>
  );
}
