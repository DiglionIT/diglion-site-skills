import { ListaDeKits } from '@/components/inicio/lista-de-kits';
import { kitsCopy } from '@/lib/copy/catalogo';
import { listarKits } from '@/lib/http/catalogo';

export const dynamic = 'force-dynamic';

export default async function Kits() {
  const kits = await listarKits();
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <h1 className="text-4xl leading-tight font-semibold tracking-tight md:text-5xl">
        {kitsCopy.title}
      </h1>
      <p className="mt-3 mb-10 max-w-xl text-lg text-muted-foreground">{kitsCopy.lead}</p>
      <ListaDeKits kits={kits} />
    </div>
  );
}
