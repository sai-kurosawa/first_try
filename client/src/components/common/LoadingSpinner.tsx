'use client';

import * as React from 'react';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { cn } from '@/lib/utils';

export interface LoadingSpinnerProps {
  message?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = '読み込み中...',
  className,
}) => {
  return (
    <EmployeeLayout>
      <div className={cn('flex items-center justify-center h-64', className)}>
        <p className="text-gray-500">{message}</p>
      </div>
    </EmployeeLayout>
  );
};
