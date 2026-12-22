'use client';

import type * as React from 'react';
import { medir, type Medicao } from '@/lib/metricas/eventos';

export function LinkMedido({
  medicao,
  href,
  children,
  ...props
}: React.ComponentProps<'a'> & { medicao: Medicao; href: string }) {
  return (
    <a {...props} href={href} onClick={() => medir(medicao)}>
      {children}
    </a>
  );
}
