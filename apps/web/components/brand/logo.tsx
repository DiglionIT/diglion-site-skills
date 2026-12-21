import Link from 'next/link';
import { appCopy } from '@/lib/copy/app';
import { Logotipo } from './logotipo';
import { Simbolo } from './simbolo';

export function Logo() {
  return (
    <Link href="/" aria-label={appCopy.homeLabel} className="flex flex-none items-center gap-2.5">
      <Simbolo className="size-6" />
      <Logotipo className="h-4 w-24" />
      <span className="label-mono border-l border-border pl-2.5 text-xs font-medium tracking-widest text-accent-cyan max-md:hidden">
        {appCopy.label}
      </span>
    </Link>
  );
}
