import { Logo } from '@/components/brand/logo';
import { moldura } from '@/lib/copy/moldura';
import { BotaoBuscar } from './botao-buscar';
import { LampadaTema } from './lampada-tema';
import { LinkComAncora } from './link-com-ancora';
import { MenuCelular } from './menu-celular';

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/75 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-5 md:px-8">
        <Logo />
        <nav aria-label={moldura.mainNav} className="ml-auto max-md:hidden">
          <ul className="flex items-center gap-1">
            {moldura.menu.map((item) => (
              <li key={item.href}>
                <LinkComAncora
                  href={item.href}
                  className="rounded-md px-3 py-2.5 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </LinkComAncora>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <BotaoBuscar />
          <LampadaTema />
          <MenuCelular />
        </div>
      </div>
    </header>
  );
}
