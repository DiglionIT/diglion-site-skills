import type { Metadata } from 'next';
import { CaixaDaComunidade } from '@/components/comunidade/caixa-da-comunidade';
import { MeuKitConteudo } from '@/components/meu-kit/meu-kit-conteudo';
import { meuKitCopy } from '@/lib/copy/catalogo';
import { comunidadeCopy } from '@/lib/copy/comunidade';
import { lerLinkDaComunidade } from '@/lib/http/catalogo';

export const metadata: Metadata = {
  title: meuKitCopy.title,
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function MeuKit() {
  const comunidade = await lerLinkDaComunidade();
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <h1 className="text-4xl leading-tight font-semibold tracking-tight md:text-5xl">
        {meuKitCopy.title}
      </h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{meuKitCopy.lead}</p>
      <MeuKitConteudo />
      <CaixaDaComunidade
        url={comunidade}
        titulo={comunidadeCopy.meuKit.title}
        texto={comunidadeCopy.meuKit.text}
      />
    </div>
  );
}
