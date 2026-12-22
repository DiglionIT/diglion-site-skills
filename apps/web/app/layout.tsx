import type { Metadata } from 'next';
import localFont from 'next/font/local';
import type * as React from 'react';
import { JanelaDeBusca } from '@/components/busca/janela-de-busca';
import { AvisoDeMetricas } from '@/components/metricas/aviso-de-metricas';
import { Cabecalho } from '@/components/moldura/cabecalho';
import { Rodape } from '@/components/moldura/rodape';
import { ThemeProvider } from '@/components/theme-provider';
import { appCopy } from '@/lib/copy/app';
import { enderecoDoSite } from '@/lib/config/site';
import { moldura } from '@/lib/copy/moldura';
import './globals.css';

const alfabet = localFont({
  src: [
    { path: './fonts/Alfabet-Regular.otf', weight: '400', style: 'normal' },
    { path: './fonts/Alfabet-Medium.otf', weight: '500', style: 'normal' },
    { path: './fonts/Alfabet-SemiBold.otf', weight: '600', style: 'normal' },
    { path: './fonts/Alfabet-Bold.otf', weight: '700', style: 'normal' },
  ],
  variable: '--font-alfabet',
  display: 'swap',
});

const chivoMono = localFont({
  src: [
    { path: './fonts/ChivoMono-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ChivoMono-Medium.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-chivo-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: enderecoDoSite,
  title: { default: appCopy.name, template: `%s · ${appCopy.name}` },
  description: appCopy.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: appCopy.name,
    title: appCopy.name,
    description: appCopy.description,
    url: '/',
  },
  twitter: { card: 'summary_large_image', title: appCopy.name, description: appCopy.description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-theme="dark"
      className={`${alfabet.variable} ${chivoMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <a
            href="#principal"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            {moldura.skipToContent}
          </a>
          <Cabecalho />
          <main id="principal" className="flex-1">
            {children}
          </main>
          <Rodape />
          <JanelaDeBusca />
          <AvisoDeMetricas />
        </ThemeProvider>
      </body>
    </html>
  );
}
