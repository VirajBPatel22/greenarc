import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const variants = {
  /** The hero's button: brand fill, inset bevel, hairline outline. */
  brand:
    'bg-brand text-white shadow-control outline outline-edge text-shadow-2xs hover:bg-brand-hover',
  /** Quiet button on a textured surface. */
  ghost:
    'text-copy shadow-hairline backdrop-blur-sm hover:bg-glass-hover hover:shadow-hairline-strong',
} as const;

const sizes = {
  sm: 'min-h-10 px-5 text-sm',
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-12 px-7 text-md',
} as const;

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export function Button({
  className,
  variant = 'brand',
  size = 'md',
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-normal',
        'transition-[background-color,box-shadow,transform] duration-control ease-out',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        'disabled:pointer-events-none disabled:opacity-50 active:not-disabled:scale-[0.96]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}

export default Button;
