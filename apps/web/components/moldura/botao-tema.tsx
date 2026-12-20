'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { moldura } from '@/lib/copy/moldura';

export function BotaoTema() {
  const { resolvedTheme, setTheme } = useTheme();
  const claro = resolvedTheme === 'light';
  return (
    <button
      type="button"
      onClick={() => setTheme(claro ? 'dark' : 'light')}
      aria-label={claro ? moldura.switchToDark : moldura.switchToLight}
      className="grid size-10 place-items-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:border-muted-foreground hover:text-foreground"
    >
      {claro ? <Moon aria-hidden className="size-4" /> : <Sun aria-hidden className="size-4" />}
    </button>
  );
}
