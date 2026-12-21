'use client';

import { Button } from '@/components/ui/button';
import { inicioCopy } from '@/lib/copy/inicio';

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-16 md:px-8">
      <h1 className="text-3xl font-semibold tracking-tight">{inicioCopy.error.title}</h1>
      <p className="text-muted-foreground">{inicioCopy.error.text}</p>
      <div>
        <Button onClick={reset}>{inicioCopy.error.retry}</Button>
      </div>
    </div>
  );
}
