import type { Metadata } from 'next';
import { BlocoDeCodigo } from '@/components/conectar/bloco-de-codigo';
import { ConversaDeExemplo } from '@/components/conectar/conversa-de-exemplo';
import { Terminal } from '@/components/item/terminal';
import { RotuloDeSecao } from '@/components/ui/rotulo-de-secao';
import { conectarCopy } from '@/lib/copy/conectar';
import { metadadosDaPagina } from '@/lib/metadata';
import { comandoDoConector, enderecoDoConector, promptPronto } from '@/lib/copy/prompts';

export const metadata: Metadata = metadadosDaPagina({
  titulo: conectarCopy.title,
  descricao: conectarCopy.lead,
  caminho: '/conectar',
});

const plataformas = ['code', 'desktop', 'web'] as const;

export default function Conectar() {
  const { connector, steps, prompt } = conectarCopy;
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-navy text-on-navy">
        <div aria-hidden className="bg-brilho-deep pointer-events-none absolute inset-0 opacity-80" />
        <div aria-hidden className="grao pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <RotuloDeSecao tom="navy">{conectarCopy.kicker}</RotuloDeSecao>
            <h1 className="titulo-display max-w-2xl text-5xl md:text-7xl">{conectarCopy.title}</h1>
            <p className="max-w-xl text-xl leading-relaxed text-subtitle">{conectarCopy.lead}</p>
            <Terminal
              className="mt-4 w-full max-w-xl border-cyan-on-navy/30"
              comando={comandoDoConector}
              rotulo={connector.title}
              dica={connector.text}
              botao={{ rotulo: connector.copy, copiado: connector.copied }}
            />
          </div>
          <ConversaDeExemplo className="border border-cyan-on-navy/20 bg-deep/40 shadow-2xl lg:mt-16" />
        </div>
      </section>

      <section aria-labelledby="passos" className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <h2 id="passos" className="titulo-display text-4xl md:text-5xl">
            {steps.title}
          </h2>
          <div className="mt-12 grid border-t border-border md:grid-cols-3">
            {plataformas.map((plataforma, indice) => (
              <div
                key={plataforma}
                className="border-b border-border py-8 md:border-b-0 md:px-8 md:first:pl-0 md:[&:not(:first-child)]:border-l"
              >
                <span className="font-mono text-2xl text-accent-cyan tabular-nums">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-4 text-xl font-medium tracking-tight">{steps[plataforma].name}</h3>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground marker:font-mono marker:text-accent-cyan">
                  {steps[plataforma].items.map((passo) => (
                    <li key={passo}>{passo}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p className="mt-10 text-sm text-muted-foreground">
            {steps.address}:{' '}
            <code className="break-all font-mono text-foreground">{enderecoDoConector}</code>
          </p>
        </div>
      </section>

      <section aria-labelledby="prompt">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
          <div>
            <h2 id="prompt" className="titulo-display text-4xl md:text-5xl">
              {prompt.title}
            </h2>
            <p className="mt-4 max-w-md text-lg text-lead">{prompt.text}</p>
          </div>
          <BlocoDeCodigo texto={promptPronto} rotulo={prompt.copy} copiado={prompt.copied} />
        </div>
      </section>
    </>
  );
}
