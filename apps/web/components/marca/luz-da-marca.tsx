import { cn } from '@/lib/utils';

export function LuzDaMarca({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <div className="luz-da-marca animate-deriva absolute -inset-16" />
      <div className="grao absolute inset-0" />
    </div>
  );
}
