import type { Metadata } from 'next';
import { BlocoDeCodigo } from '@/components/conectar/bloco-de-codigo';
import { ConversaDeExemplo } from '@/components/conectar/conversa-de-exemplo';
import { Terminal } from '@/components/item/terminal';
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
    <div className="mx-auto w-full max-w-7xl px-5 py-12 md:px-8 md:py-20">
      <h1 className="titulo-display max-w-3xl text-5xl md:text-7xl">{conectarCopy.title}</h1>
      <p className="mt-6 max-w-xl text-xl leading-relaxed text-lead">{conectarCopy.lead}</p>

      <div className="mt-16 grid gap-16 lg:grid-cols-2 lg:gap-20">
        <div className="flex min-w-0 flex-col gap-16">
          <section aria-labelledby="conector" className="flex flex-col gap-4">
            <h2 id="conector" className="titulo-display text-3xl md:text-4xl">
              {connector.title}
            </h2>
            <p className="max-w-xl text-lg text-lead">{connector.text}</p>
            <Terminal
              className="mt-2"
              comando={comandoDoConector}
              medicao={{ evento: 'copiar_comando', origem: 'conector', alvo: 'conector' }}
              rotulo={connector.terminal}
              botao={{ rotulo: connector.copy, copiado: connector.copied }}
            />
          </section>

          <section aria-labelledby="passos" className="flex flex-col gap-8">
            <h2 id="passos" className="titulo-display text-3xl md:text-4xl">
              {steps.title}
            </h2>
            {plataformas.map((plataforma) => (
              <div key={plataforma} className="border-t border-border pt-6">
                <h3 className="label-marca text-sm text-accent-cyan">{steps[plataforma].name}</h3>
                <ol className="mt-4 ml-3 list-decimal space-y-2 pl-8 text-lg text-muted-foreground marker:font-mono marker:text-accent-cyan">
                  {steps[plataforma].items.map((passo) => (
                    <li key={passo}>{passo}</li>
                  ))}
                </ol>
              </div>
            ))}
            <p className="text-sm text-muted-foreground">
              {steps.address}:{' '}
              <code className="font-mono break-all text-foreground">{enderecoDoConector}</code>
            </p>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-16">
          <ConversaDeExemplo />

          <section aria-labelledby="prompt" className="flex flex-col gap-4">
            <h2 id="prompt" className="titulo-display text-3xl md:text-4xl">
              {prompt.title}
            </h2>
            <p className="max-w-xl text-lg text-lead">{prompt.text}</p>
            <BlocoDeCodigo
              texto={promptPronto}
              rotulo={prompt.copy}
              copiado={prompt.copied}
              medicao={{ evento: 'copiar_comando', origem: 'prompt', alvo: 'prompt' }}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
