import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { links } from '@/lib/config/links';
import { moldura } from '@/lib/copy/moldura';

export function Rodape() {
  const { footer } = moldura;
  return (
    <footer aria-label={moldura.footerNav} className="mt-auto border-t border-border">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 md:grid-cols-2 md:px-8">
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
        <aside className="flex flex-col gap-2 self-start rounded-lg border border-border bg-card p-5">
          <p className="text-base font-medium text-foreground">{footer.squadTitle}</p>
          <p className="text-sm text-muted-foreground">{footer.squadText}</p>
          <a
            href={links.squadIa}
            className="label-mono mt-1 inline-flex items-center gap-1.5 text-xs text-accent-cyan underline-offset-4 hover:underline"
          >
            {footer.squadLink}
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
        </aside>
      </div>
      <p className="border-t border-border px-5 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {footer.rights}
      </p>
    </footer>
  );
}
