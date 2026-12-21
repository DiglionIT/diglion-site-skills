import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';

type Props = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & { href: string };

export function LinkComAncora({ href, children, ...resto }: Props) {
  if (href.includes('#')) {
    return (
      <a href={href} {...resto}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...resto}>
      {children}
    </Link>
  );
}
