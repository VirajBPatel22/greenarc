import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      className={cn(
        'min-h-11 w-full min-w-0 rounded-control border border-edge-soft bg-transparent px-4 text-sm text-ink',
        'placeholder:text-muted-foreground',
        'transition-[border-color,box-shadow] duration-control ease-out',
        'focus-visible:border-brand focus-visible:ring-1 focus-visible:ring-brand focus-visible:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export default Input;
