import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'border-primary bg-primary text-primary-foreground hover:border-primary-hover hover:bg-primary-hover',
        outline: 'border-border-strong bg-transparent text-foreground hover:border-foreground',
        ghost: 'border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground',
        marca:
          'label-marca h-13 rounded-full border-primary bg-primary px-7 text-primary-foreground hover:border-primary-hover hover:bg-primary-hover [&_svg]:text-cyan-on-navy [&_svg]:transition-transform hover:[&_svg]:translate-x-0.5',
        contorno:
          'label-marca h-13 rounded-full border-border-strong px-7 text-foreground hover:border-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

function Button({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? 'default'}
      className={cn(buttonVariants({ variant, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
