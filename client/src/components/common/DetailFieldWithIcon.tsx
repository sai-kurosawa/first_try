'use client';

import * as React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DetailFieldWithIconProps {
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
}

export const DetailFieldWithIcon: React.FC<DetailFieldWithIconProps> = ({
  icon: Icon,
  children,
  className,
}) => {
  return (
    <div className={cn('flex items-start', className)}>
      <Icon className="h-4 w-4 text-gray-400 mt-0.5 mr-2 flex-shrink-0" />
      <div className="text-sm text-gray-900">{children}</div>
    </div>
  );
};
