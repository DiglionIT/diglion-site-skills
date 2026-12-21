import { conectarCopy } from '@/lib/copy/conectar';
import { cn } from '@/lib/utils';

export function ConversaDeExemplo({ className }: { className?: string }) {
  const { example } = conectarCopy;
  return (
    <section
      aria-label={example.label}
      className={cn('rounded-xl bg-navy p-5 text-on-navy md:p-8', className)}
    >
      <p className="label-mono mb-5 text-xs text-cyan-on-navy">{example.label}</p>
      <ol className="flex flex-col gap-4">
        {example.lines.map((linha, indice) => (
          <li
            key={indice}
            className={cn('flex flex-col gap-1', linha.quem === 'pessoa' && 'items-end')}
          >
            <span className="label-mono text-xs text-subtitle">
              {linha.quem === 'pessoa' ? example.person : example.claude}
            </span>
            <p
              className={cn(
                'max-w-xl rounded-lg px-4 py-3',
                linha.quem === 'pessoa' ? 'bg-primary text-primary-foreground' : 'bg-deep',
              )}
            >
              {linha.texto}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
