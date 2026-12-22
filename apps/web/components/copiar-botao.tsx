'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { itemPagina } from '@/lib/copy/catalogo';
import { medir, type Medicao } from '@/lib/metricas/eventos';

const MS_DA_CONFIRMACAO = 2000;

export function CopiarBotao({
  texto,
  rotulo = itemPagina.copy,
  copiado = itemPagina.copied,
  variante = 'outline',
  medicao,
}: {
  texto: string;
  rotulo?: string;
  copiado?: string;
  variante?: 'default' | 'outline' | 'ghost' | 'marca' | 'contorno';
  medicao?: Medicao;
}) {
  const [estado, setEstado] = useState<'parado' | 'copiado' | 'falhou'>('parado');
  const relogio = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (relogio.current !== null) clearTimeout(relogio.current);
    },
    [],
  );

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado('copiado');
      if (medicao) medir(medicao);
    } catch {
      setEstado('falhou');
    }
    if (relogio.current !== null) clearTimeout(relogio.current);
    relogio.current = setTimeout(() => setEstado('parado'), MS_DA_CONFIRMACAO);
  }

  return (
    <>
      <Button type="button" variant={variante} onClick={copiar}>
        {estado === 'copiado' ? <Check aria-hidden /> : <Copy aria-hidden />}
        {estado === 'copiado' ? copiado : rotulo}
      </Button>
      <span role="status" className="sr-only">
        {estado === 'copiado'
          ? itemPagina.copied
          : estado === 'falhou'
            ? itemPagina.copyFailed
            : ''}
      </span>
      {estado === 'falhou' ? (
        <span className="text-sm text-destructive">{itemPagina.copyFailed}</span>
      ) : null}
    </>
  );
}
