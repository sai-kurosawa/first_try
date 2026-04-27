'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ListAreaProps {
  children: React.ReactNode;
  emptyMessage?: string;
  isEmpty?: boolean;
  className?: string;
}

export const ListArea: React.FC<ListAreaProps> = ({
  children,
  emptyMessage = 'データがありません',
  isEmpty = false,
  className,
}) => {
  if (isEmpty) {
    return (
      <div
        className={cn(
          'flex items-center justify-center h-64 bg-white rounded-lg border border-gray-200',
          className,
        )}
      >
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return <div className={cn('space-y-4', className)}>{children}</div>;
};
