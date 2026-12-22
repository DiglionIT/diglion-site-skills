import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { ApeloDaComunidade } from '@/components/comunidade/apelo-da-comunidade';
import { links } from '@/lib/config/links';
import { lerLinkDaComunidade } from '@/lib/http/catalogo';
import { moldura } from '@/lib/copy/moldura';
import { privacidadeCopy } from '@/lib/copy/privacidade';

export async function Rodape() {
  const { footer } = moldura;
  const comunidade = await lerLinkDaComunidade();
  return (
    <footer aria-label={moldura.footerNav} className="mt-auto border-t border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 py-16 md:px-8 md:py-20">
        <ApeloDaComunidade url={comunidade} />
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-prose text-sm text-muted-foreground">{footer.tagline}</p>
          <p className="text-sm text-muted-foreground">
            {footer.madeBy}{' '}
            <a
              href={links.diglion}
              className="font-medium text-foreground underline underline-offset-4"
            >
              {footer.diglion}
            </a>
            .
          </p>
        </div>
      </div>
      <p className="border-t border-border px-5 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {footer.rights}{' '}
        <Link href="/privacidade" className="underline underline-offset-4">
          {privacidadeCopy.link}
        </Link>
      </p>
    </footer>
  );
}
