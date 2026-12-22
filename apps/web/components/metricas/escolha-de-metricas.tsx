'use client';

import { Button } from '@/components/ui/button';
import { privacidadeCopy } from '@/lib/copy/privacidade';
import { useMetricas } from '@/lib/metricas/use-metricas';

const { choice, notice } = privacidadeCopy;

export function EscolhaDeMetricas() {
  const { id, escolha, escolher } = useMetricas();
  if (escolha === null) return null;

  return (
    <div className="flex flex-col items-start gap-4">
      <p role="status" className="text-lg">
        {id === null ? choice.desligadas : choice[escolha]}
      </p>
      {id === null ? null : (
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            aria-pressed={escolha === 'recusado'}
            onClick={() => escolher('recusado')}
          >
            {notice.reject}
          </Button>
          <Button
            type="button"
            variant="outline"
            aria-pressed={escolha === 'aceito'}
            onClick={() => escolher('aceito')}
          >
            {notice.accept}
          </Button>
        </div>
      )}
    </div>
  );
}
