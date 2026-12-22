'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { CopiarBotao } from '@/components/copiar-botao';
import { LinhaDeItem } from '@/components/item/linha-de-item';
import { Button, buttonVariants } from '@/components/ui/button';
import { meuKitCopy } from '@/lib/copy/catalogo';
import type { ItemResumo } from '@/lib/http/catalogo';
import { comandosDeInstalacao } from '@/lib/meu-kit/instalacao';
import { promptDoMeuKit } from '@/lib/meu-kit/prompt';
import { useMeuKit } from '@/lib/meu-kit/use-meu-kit';
import { LinkComAncora } from '@/components/moldura/link-com-ancora';

type Carga = { chave: string; itens: ItemResumo[] } | { chave: string; erro: true };

const semAssinatura = () => () => undefined;

export function MeuKitConteudo() {
  const meuKit = useMeuKit();
  const noNavegador = useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  );
  const [carga, setCarga] = useState<Carga | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const chave = meuKit.ids.join(',');

  useEffect(() => {
    if (chave === '') return;
    const controle = new AbortController();
    (async () => {
      try {
        const resposta = await fetch(`/api/itens?ids=${encodeURIComponent(chave)}`, {
          signal: controle.signal,
        });
        if (!resposta.ok) throw new Error('falhou');
        const dados = (await resposta.json()) as { itens: ItemResumo[] };
        setCarga({ chave, itens: dados.itens });
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === 'AbortError') return;
        setCarga({ chave, erro: true });
      }
    })();
    return () => controle.abort();
  }, [chave, tentativa]);

  if (!noNavegador) return null;

  if (chave === '') {
    return (
      <div className="mt-8 rounded-lg border border-border bg-card p-6">
        <p className="font-medium">{meuKitCopy.empty.title}</p>
        <p className="mt-1 text-muted-foreground">{meuKitCopy.empty.text}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <LinkComAncora href="/#categorias" className={buttonVariants()}>
            {meuKitCopy.empty.categories}
          </LinkComAncora>
          <Link href="/kits" className={buttonVariants({ variant: 'outline' })}>
            {meuKitCopy.empty.kits}
          </Link>
        </div>
      </div>
    );
  }

  const atual = carga?.chave === chave ? carga : null;
  if (atual === null) {
    return (
      <p role="status" className="mt-8 text-muted-foreground">
        {meuKitCopy.loading}
      </p>
    );
  }
  if ('erro' in atual) {
    return (
      <div role="alert" className="mt-8 flex flex-col items-start gap-3">
        <p className="text-destructive">{meuKitCopy.error}</p>
        <Button variant="outline" onClick={() => setTentativa((n) => n + 1)}>
          {meuKitCopy.retry}
        </Button>
      </div>
    );
  }

  const itens = atual.itens;
  const comandos = comandosDeInstalacao(itens);
  const semComando = itens.some((item) => item.instalar === null);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {comandos === '' ? null : (
          <CopiarBotao
            texto={comandos}
            rotulo={meuKitCopy.installAll}
            copiado={meuKitCopy.copiedAll}
            variante="default"
            medicao={{ evento: 'copiar_comando', origem: 'meu_kit', alvo: 'instalacao' }}
          />
        )}
        <CopiarBotao
          texto={promptDoMeuKit(itens)}
          rotulo={meuKitCopy.copyPrompt}
          copiado={meuKitCopy.copiedAll}
          medicao={{ evento: 'copiar_comando', origem: 'meu_kit', alvo: 'prompt' }}
        />
        <Button variant="ghost" onClick={meuKit.limpar}>
          {meuKitCopy.clear}
        </Button>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{meuKitCopy.promptHint}</p>
      {semComando ? (
        <p className="mt-1 text-sm text-muted-foreground">{meuKitCopy.noCommand}</p>
      ) : null}
      <p role="status" className="label-mono mt-8 text-xs text-accent-cyan">
        {meuKitCopy.count(itens.length)}
      </p>
      <ul aria-label={meuKitCopy.list} className="mt-3 border-t border-border">
        {itens.map((item) => (
          <LinhaDeItem
            key={item.id}
            item={item}
            acao={
              <Button
                variant="outline"
                aria-label={meuKitCopy.removeNamed(item.nome)}
                onClick={() => meuKit.tirar(item.id)}
              >
                {meuKitCopy.remove}
              </Button>
            }
          />
        ))}
      </ul>
    </>
  );
}
