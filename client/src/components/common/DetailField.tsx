'use client';

import * as React from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface DetailFieldProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export const DetailField: React.FC<DetailFieldProps> = ({ label, children, className }) => {
  return (
    <div className={cn('', className)}>
      <Label className="text-gray-500">{label}</Label>
      <div className="text-sm text-gray-900 mt-1">{children}</div>
    </div>
  );
};
