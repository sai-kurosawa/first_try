'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { ControllerRenderProps } from 'react-hook-form';

export interface DateTimeInputProps {
  field: ControllerRenderProps<any, any>;
  className?: string;
}

export const DateTimeInput: React.FC<DateTimeInputProps> = ({ field, className }) => {
  return (
    <Input
      type="datetime-local"
      {...field}
      value={field.value ? (field.value as string) : ''}
      onChange={(e) => field.onChange(e.target.value)}
      className={className}
    />
  );
};
