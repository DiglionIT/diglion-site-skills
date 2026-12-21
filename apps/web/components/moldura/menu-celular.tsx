'use client';

import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { moldura } from '@/lib/copy/moldura';
import { LinkComAncora } from './link-com-ancora';

export function MenuCelular() {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls="menu-celular"
        aria-label={aberto ? moldura.closeMenu : moldura.openMenu}
        onClick={() => setAberto((valor) => !valor)}
        className="grid size-10 place-items-center rounded-md border border-border bg-card text-foreground"
      >
        {aberto ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
      </button>
      {aberto ? (
        <nav
          id="menu-celular"
          aria-label={moldura.mainNav}
          className="absolute inset-x-0 top-full border-b border-border bg-background px-5 pb-4"
        >
          <ul className="flex flex-col">
            {moldura.menu.map((item) => (
              <li key={item.href}>
                <LinkComAncora
                  href={item.href}
                  onClick={() => setAberto(false)}
                  className="flex h-12 items-center border-b border-border text-base text-foreground last:border-b-0"
                >
                  {item.label}
                </LinkComAncora>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
