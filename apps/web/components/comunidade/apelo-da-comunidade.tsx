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
      className="superficie grid scroll-mt-24 overflow-hidden rounded-2xl border border-border md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
    >
      <Image
        src="/fotos/equipe-diglion.jpg"
        alt={comunidadeCopy.photo}
        width={1400}
        height={897}
        sizes="(min-width: 768px) 40rem, 100vw"
        className="aspect-video h-full w-full object-cover"
      />
      <div className="flex flex-col items-start gap-4 p-6 md:p-10">
        <RotuloDeSecao>{home.label}</RotuloDeSecao>
        <h2 id="comunidade-titulo" className="titulo-display mt-2 text-4xl text-balance md:text-5xl">
          {home.title}
        </h2>
        <p className="max-w-md text-lg text-lead">{home.text}</p>
        <dl className="w-full max-w-md border-t border-border">
          {home.acoes.map((acao) => (
            <div
              key={acao.nome}
              className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-4 border-b border-border py-3"
            >
              <dt className="label-marca text-xs text-accent-cyan">{acao.nome}</dt>
              <dd className="text-muted-foreground">{acao.texto}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-2">
          <BotaoComunidade url={url} variante="marca" />
        </div>
      </div>
    </section>
  );
}
