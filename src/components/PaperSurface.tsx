import React from 'react';

export type PaperVariant = 'parchment' | 'dotgrid' | 'scrap' | 'plain';

interface PaperSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: PaperVariant;
  silhouette?: 'none' | 'primary' | 'alt';
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<PaperVariant, string> = {
  parchment: 'paper-parchment',
  dotgrid: 'paper-dotgrid',
  scrap: 'paper-scrap',
  plain: 'bg-[var(--bd-surface-elevated)] border border-[var(--bd-border)]',
};

const SILHOUETTE_CLASSES = {
  none: 'rounded-[10px]',
  primary: 'paper-silhouette',
  alt: 'paper-silhouette-alt',
};

export function PaperSurface({
  variant = 'parchment',
  silhouette = 'none',
  className = '',
  children,
  ...rest
}: PaperSurfaceProps) {
  return (
    <div
      className={`${VARIANT_CLASSES[variant]} ${SILHOUETTE_CLASSES[silhouette]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
