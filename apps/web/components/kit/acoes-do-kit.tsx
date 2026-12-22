'use client';

import { Check, Plus } from 'lucide-react';
import Link from 'next/link';
import { CopiarBotao } from '@/components/copiar-botao';
import { Button, buttonVariants } from '@/components/ui/button';
import { kitsCopy } from '@/lib/copy/catalogo';
import type { ItemResumo } from '@/lib/http/catalogo';
import { medir } from '@/lib/metricas/eventos';
import { comandosDeInstalacao } from '@/lib/meu-kit/instalacao';
import { useMeuKit } from '@/lib/meu-kit/use-meu-kit';

export function AcoesDoKit({ id, itens }: { id: string; itens: ItemResumo[] }) {
  const meuKit = useMeuKit();
  const ids = itens.map((item) => item.id);
  const todosGuardados = ids.length > 0 && ids.every((itemId) => meuKit.tem(itemId));
  const instalacao = comandosDeInstalacao(itens);
  const semComando = itens.filter((item) => item.instalar === null).length;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="marca" onClick={() => {
            medir({ evento: 'guardar', origem: 'kit', alvo: id });
            meuKit.guardar(ids);
          }} disabled={todosGuardados}>
          {todosGuardados ? <Check aria-hidden /> : <Plus aria-hidden />}
          {todosGuardados ? kitsCopy.savedAll : kitsCopy.saveAll}
        </Button>
        {instalacao === '' ? null : (
          <CopiarBotao
            texto={instalacao}
            rotulo={kitsCopy.copyInstall}
            variante="contorno"
            medicao={{ evento: 'copiar_comando', origem: 'kit', alvo: id }}
          />
        )}
        {todosGuardados ? (
          <Link href="/meu-kit" className={buttonVariants({ variant: 'ghost' })}>
            {kitsCopy.openMyKit}
          </Link>
        ) : null}
      </div>
      {semComando > 0 ? (
        <p className="text-sm text-muted-foreground">{kitsCopy.semComando(semComando)}</p>
      ) : null}
    </div>
  );
}
