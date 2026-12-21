'use client';

import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { marcaCopy } from '@/lib/copy/marca';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const next = resolvedTheme === 'light' ? 'dark' : 'light';
  return (
    <Button variant="outline" onClick={() => setTheme(next)}>
      {marcaCopy.toggle}
    </Button>
  );
}
