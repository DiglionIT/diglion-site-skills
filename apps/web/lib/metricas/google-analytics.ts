declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...argumentos: unknown[]) => void;
  }
}

const ENDERECO = 'https://www.googletagmanager.com/gtag/js';

export function ligarGoogleAnalytics(id: string): void {
  Reflect.set(window, `ga-disable-${id}`, false);
  if (window.gtag !== undefined) return;
  const fila = (window.dataLayer ??= []);
  window.gtag = function gtag() {
    // O gtag.js só entende o objeto `arguments`, não um array.
    // eslint-disable-next-line prefer-rest-params
    fila.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `${ENDERECO}?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

function apagarCookies(): void {
  const partes = window.location.hostname.split('.');
  const dominios = ['', ...partes.map((_, i) => `; domain=.${partes.slice(i).join('.')}`)];
  for (const cookie of document.cookie.split(';')) {
    const nome = cookie.split('=')[0]?.trim();
    if (nome === undefined || !/^_ga($|_)/.test(nome)) continue;
    for (const dominio of dominios) {
      document.cookie = `${nome}=; max-age=0; path=/${dominio}`;
    }
  }
}

export function desligarGoogleAnalytics(id: string): void {
  if (window.gtag === undefined) return;
  Reflect.set(window, `ga-disable-${id}`, true);
  apagarCookies();
}
