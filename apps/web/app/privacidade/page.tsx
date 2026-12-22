import type { Metadata } from 'next';
import { EscolhaDeMetricas } from '@/components/metricas/escolha-de-metricas';
import { privacidadeCopy } from '@/lib/copy/privacidade';
import { metadadosDaPagina } from '@/lib/metadata';

export const metadata: Metadata = metadadosDaPagina({
  titulo: privacidadeCopy.title,
  descricao: privacidadeCopy.lead,
  caminho: '/privacidade',
});

export default function Privacidade() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 md:px-8 md:py-20">
      <h1 className="titulo-display text-4xl md:text-7xl">{privacidadeCopy.title}</h1>
      <p className="mt-6 max-w-xl text-xl leading-relaxed text-lead">{privacidadeCopy.lead}</p>
      <div className="mt-12 flex max-w-2xl flex-col gap-10">
        {privacidadeCopy.sections.map((section) => (
          <section key={section.title} className="border-t border-border pt-6">
            <h2 className="titulo-display text-3xl">{section.title}</h2>
            <p className="mt-3 text-lg text-muted-foreground">{section.text}</p>
          </section>
        ))}
        <section aria-labelledby="escolha" className="border-t border-border pt-6">
          <h2 id="escolha" className="titulo-display mb-3 text-3xl">
            {privacidadeCopy.choice.title}
          </h2>
          <EscolhaDeMetricas />
        </section>
      </div>
    </div>
  );
}
