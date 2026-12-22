'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { privacidadeCopy } from '@/lib/copy/privacidade';
import { desligarGoogleAnalytics, ligarGoogleAnalytics } from '@/lib/metricas/google-analytics';
import { useMetricas } from '@/lib/metricas/use-metricas';

const { notice, link } = privacidadeCopy;

export function AvisoDeMetricas() {
  const { id, escolha, escolher } = useMetricas();
  const naPaginaDePrivacidade = usePathname() === '/privacidade';

  useEffect(() => {
    if (id === null) return;
    if (escolha === 'aceito') ligarGoogleAnalytics(id);
    if (escolha === 'recusado') desligarGoogleAnalytics(id);
  }, [id, escolha]);

  if (id === null || escolha !== 'pendente' || naPaginaDePrivacidade) return null;

  return (
    <aside
      aria-label={notice.label}
      className="fixed inset-x-3 bottom-3 z-40 flex flex-col gap-3 rounded-2xl border border-border-strong bg-card p-4 shadow-2xl md:right-auto md:max-w-md md:p-5"
    >
      <p className="text-sm">
        {notice.text}{' '}
        <Link href="/privacidade" className="text-accent-cyan underline underline-offset-4">
          {notice.more}
          <span className="sr-only">: {link}</span>
        </Link>
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={() => escolher('recusado')}>
          {notice.reject}
        </Button>
        <Button type="button" variant="outline" onClick={() => escolher('aceito')}>
          {notice.accept}
        </Button>
      </div>
    </aside>
  );
}
