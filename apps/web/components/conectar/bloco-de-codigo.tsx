import { CopiarBotao } from '@/components/copiar-botao';

export function BlocoDeCodigo({
  texto,
  rotulo,
  copiado,
}: {
  texto: string;
  rotulo: string;
  copiado: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <pre className="overflow-x-auto rounded-md border border-border bg-card px-4 py-3 text-sm whitespace-pre-wrap break-words">
        <code>{texto}</code>
      </pre>
      <div className="flex flex-wrap items-center gap-3">
        <CopiarBotao texto={texto} rotulo={rotulo} copiado={copiado} variante="default" />
      </div>
    </div>
  );
}
