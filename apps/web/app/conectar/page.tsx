import type { Metadata } from 'next';
import { BlocoDeCodigo } from '@/components/conectar/bloco-de-codigo';
import { ConversaDeExemplo } from '@/components/conectar/conversa-de-exemplo';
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
    <div className="mx-auto w-full max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <h1 className="max-w-3xl text-4xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">
        {conectarCopy.title}
      </h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{conectarCopy.lead}</p>

      <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-12">
          <section aria-labelledby="conector" className="flex flex-col gap-4">
            <h2 id="conector" className="text-2xl font-semibold tracking-tight">
              {connector.title}
            </h2>
            <p className="max-w-xl text-muted-foreground">{connector.text}</p>
            <BlocoDeCodigo
              texto={comandoDoConector}
              rotulo={connector.copy}
              copiado={connector.copied}
            />
          </section>

          <section aria-labelledby="passos" className="flex flex-col gap-6">
            <h2 id="passos" className="text-2xl font-semibold tracking-tight">
              {steps.title}
            </h2>
            {plataformas.map((plataforma) => (
              <div key={plataforma}>
                <h3 className="text-lg font-semibold">{steps[plataforma].name}</h3>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-muted-foreground marker:text-accent-cyan">
                  {steps[plataforma].items.map((passo) => (
                    <li key={passo}>{passo}</li>
                  ))}
                </ol>
              </div>
            ))}
            <p className="text-sm text-muted-foreground">
              {steps.address}:{' '}
              <code className="break-all text-foreground">{enderecoDoConector}</code>
            </p>
          </section>
        </div>

        <div className="flex flex-col gap-12">
          <ConversaDeExemplo />

          <section aria-labelledby="prompt" className="flex flex-col gap-4">
            <h2 id="prompt" className="text-2xl font-semibold tracking-tight">
              {prompt.title}
            </h2>
            <p className="max-w-xl text-muted-foreground">{prompt.text}</p>
            <BlocoDeCodigo texto={promptPronto} rotulo={prompt.copy} copiado={prompt.copied} />
          </section>
        </div>
      </div>
    </div>
  );
}
