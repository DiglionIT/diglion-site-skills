import Image from 'next/image';
import { RotuloDeSecao } from '@/components/ui/rotulo-de-secao';
import { comunidadeCopy } from '@/lib/copy/comunidade';
import { BotaoComunidade } from './botao-comunidade';

export function ApeloDaComunidade({ url }: { url: string | null }) {
  const { home } = comunidadeCopy;
  return (
    <section
      id="comunidade"
      aria-labelledby="comunidade-titulo"
      className="superficie grid scroll-mt-24 overflow-hidden rounded-2xl border border-border md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <Image
        src="/fotos/equipe-diglion.jpg"
        alt={comunidadeCopy.photo}
        width={1400}
        height={897}
        sizes="(min-width: 768px) 40rem, 100vw"
        className="aspect-3/2 h-full w-full object-cover object-top"
      />
      <div className="flex flex-col items-start justify-center gap-4 p-6 md:p-10">
        <RotuloDeSecao>{home.label}</RotuloDeSecao>
        <h2 id="comunidade-titulo" className="titulo-display mt-2 text-4xl text-balance md:text-5xl">
          {home.title}
        </h2>
        <p className="max-w-md text-lg text-lead">{home.text}</p>
        <div className="mt-2">
          <BotaoComunidade url={url} variante="marca" origem="convite" />
        </div>
      </div>
      <dl className="grid border-t border-border md:col-span-2 md:grid-cols-3">
        {home.acoes.map((acao) => (
          <div
            key={acao.nome}
            className="flex flex-col gap-2 border-b border-border p-6 last:border-b-0 md:border-b-0 md:px-10 md:[&:not(:first-child)]:border-l"
          >
            <dt className="label-marca text-xs text-accent-cyan">{acao.nome}</dt>
            <dd className="text-muted-foreground">{acao.texto}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
