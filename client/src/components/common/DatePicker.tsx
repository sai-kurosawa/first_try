'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useHolidays, isHoliday } from '@/hooks/useHolidays';

interface DatePickerProps {
  value?: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  organizationCode?: string;
  storeCode?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = '日付を選択',
  disabled,
  className,
  organizationCode,
  storeCode,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // 祝日データを取得（organizationCodeとstoreCodeが提供された場合のみ）
  const holidayDates = useHolidays(organizationCode, storeCode);

  const handleSelect = (date: Date | undefined) => {
    onChange(date || null);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          value={value ? format(value, 'yyyy-MM-dd', { locale: ja }) : ''}
          placeholder={placeholder}
          disabled={disabled}
          readOnly
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={cn(
            'cursor-pointer pr-20',
            className?.includes('border-red-500') &&
              'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500',
          )}
        />
        {value && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-10 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            aria-label="日付をクリア"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <CalendarIcon
          className={cn(
            'absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 pointer-events-none',
            className?.includes('border-red-500') ? 'text-red-500' : 'text-gray-400',
          )}
        />
      </div>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute z-50 mt-1 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg p-3">
            <DayPicker
              mode="single"
              selected={value || undefined}
              onSelect={handleSelect}
              locale={ja}
              className="rdp"
              modifiers={{
                sunday: { dayOfWeek: [0] },
                saturday: { dayOfWeek: [6] },
                holiday: (date) => isHoliday(date, holidayDates),
              }}
              modifiersClassNames={{
                sunday: 'rdp-sunday',
                saturday: 'rdp-saturday',
                holiday: 'rdp-sunday', // 祝日は日曜と同じ赤
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
