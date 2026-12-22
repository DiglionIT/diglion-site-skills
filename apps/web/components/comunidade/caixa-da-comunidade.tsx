import { BotaoComunidade } from './botao-comunidade';

export function CaixaDaComunidade({
  url,
  titulo,
  texto,
}: {
  url: string | null;
  titulo: string;
  texto: string;
}) {
  if (url === null) return null;
  return (
    <aside
      aria-label={titulo}
      className="mt-14 flex flex-col items-start gap-3 rounded-lg border border-border bg-card p-5 md:flex-row md:items-center md:justify-between md:gap-6"
    >
      <div>
        <p className="font-medium">{titulo}</p>
        <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
      </div>
      <BotaoComunidade url={url} variante="outline" origem="caixa" />
    </aside>
  );
}
