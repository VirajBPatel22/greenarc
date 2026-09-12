import { type HTMLAttributes, type FC } from 'react';

export const Card: FC<HTMLAttributes<HTMLDivElement>> = ({ className = '', ...props }) => (
  <div className={`rounded-xl border border-border bg-card ${className}`} {...props} />
);

export const CardContent: FC<HTMLAttributes<HTMLDivElement>> = ({ className = '', ...props }) => (
  <div className={`p-6 ${className}`} {...props} />
);
