'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface DetailGridProps {
  children: React.ReactNode;
  cols?: 1 | 2 | 3;
  className?: string;
}

export const DetailGrid: React.FC<DetailGridProps> = ({ children, cols = 2, className }) => {
  const gridCols = cols === 3 ? 'grid-cols-3' : cols === 1 ? 'grid-cols-1' : 'grid-cols-2';
  return <div className={cn('grid', gridCols, 'gap-4', className)}>{children}</div>;
};
