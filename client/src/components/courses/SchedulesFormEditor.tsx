'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/common/Radio';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus } from 'lucide-react';
import { TimeInput } from '@/components/common/TimeInput';
import { DatePicker } from '@/components/common/DatePicker';
import { format } from 'date-fns';
import { WEEKDAY_OPTIONS } from '@/lib/calendar-utils';
import { cn } from '@/lib/utils';

type FieldError = { message?: string; type?: string };
type ScheduleFieldErrors = Record<string, FieldError | undefined>;

export interface ScheduleFormInput {
  id?: string;
  startTime: string;
  endTime: string;
  recurrencePattern?: string;
  recurrenceStartAt?: string;
  recurrenceEndAt?: string;
  recurrenceCount?: number;
  exceptionDates?: string;
}

interface SchedulesFormEditorProps {
  value: ScheduleFormInput[];
  onChange: (value: ScheduleFormInput[]) => void;
  disabled?: boolean;
  errors?: (ScheduleFieldErrors | undefined)[];
}

const parseRecurrence = (
  pattern?: string,
): {
  recurrencePattern: 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly';
  recurrenceWeekdays: string[];
} => {
  if (!pattern) return { recurrencePattern: 'none', recurrenceWeekdays: [] };
  const [kind, days] = pattern.split(':');
  if (kind === 'weekly' || kind === 'biweekly') {
    return {
      recurrencePattern: kind,
      recurrenceWeekdays: days ? days.split(',') : [],
    };
  }
  if (kind === 'daily' || kind === 'monthly') {
    return { recurrencePattern: kind, recurrenceWeekdays: [] };
  }
  return { recurrencePattern: 'none', recurrenceWeekdays: [] };
};

const buildRecurrencePattern = (pattern: string, weekdays?: string[]) => {
  if (!pattern || pattern === 'none') return undefined;
  if ((pattern === 'weekly' || pattern === 'biweekly') && weekdays?.length) {
    return `${pattern}:${weekdays.join(',')}`;
  }
  return pattern;
};

const toDateLocal = (iso?: string) => {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch {
    return '';
  }
};

const dateToISOString = (dateStr?: string) => {
  if (!dateStr || dateStr === '') return undefined;
  try {
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) return undefined;
    return date.toISOString();
  } catch {
    return undefined;
  }
};

export function SchedulesFormEditor({
  value,
  onChange,
  disabled = false,
  errors,
}: SchedulesFormEditorProps) {
  const [schedules, setSchedules] = useState<ScheduleFormInput[]>(value || []);

  // valueが変更されたときに内部状態を更新
  useEffect(() => {
    setSchedules(value || []);
  }, [value]);

  const handleAdd = () => {
    const newSchedules = [
      ...schedules,
      {
        startTime: '',
        endTime: '',
        recurrencePattern: undefined,
        recurrenceStartAt: undefined,
        recurrenceEndAt: undefined,
        recurrenceCount: undefined,
        exceptionDates: undefined,
      },
    ];
    setSchedules(newSchedules);
    onChange(newSchedules);
  };

  const handleRemove = (index: number) => {
    const newSchedules = schedules.filter((_, i) => i !== index);
    setSchedules(newSchedules);
    onChange(newSchedules);
  };

  const handleFieldChange = (index: number, field: keyof ScheduleFormInput, fieldValue: any) => {
    const newSchedules = [...schedules];
    newSchedules[index] = {
      ...newSchedules[index],
      [field]: fieldValue,
    };
    setSchedules(newSchedules);
    onChange(newSchedules);
  };

  const handleWeekdayToggle = (index: number, weekday: string) => {
    const schedule = schedules[index];
    const { recurrencePattern, recurrenceWeekdays } = parseRecurrence(schedule.recurrencePattern);
    const weekdays = recurrenceWeekdays || [];
    const newWeekdays = weekdays.includes(weekday)
      ? weekdays.filter((w) => w !== weekday)
      : [...weekdays, weekday];
    const newPattern = buildRecurrencePattern(recurrencePattern, newWeekdays);
    handleFieldChange(index, 'recurrencePattern', newPattern);
  };

  return (
    <div className="space-y-4">
      {schedules.map((schedule, index) => {
        const { recurrencePattern, recurrenceWeekdays } = parseRecurrence(
          schedule.recurrencePattern,
        );
        const itemErrors = errors?.[index];
        const startTimeError = itemErrors?.startTime;
        const endTimeError = itemErrors?.endTime;

        return (
          <div
            key={index}
            className={cn(
              'p-4 border rounded-lg bg-[#fff] dark:bg-gray-800/50 space-y-4',
              (startTimeError || endTimeError) && 'border-red-300 dark:border-red-700',
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                スケジュール {index + 1}
              </h4>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemove(index)}
                disabled={disabled}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {/* 繰り返しパターン + 曜日 */}
              <div className="col-span-4 flex flex-wrap items-center gap-4">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 shrink-0">
                  繰り返し
                </label>
                <RadioGroup
                  value={recurrencePattern}
                  onValueChange={(value) => {
                    const newPattern = buildRecurrencePattern(
                      value as 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly',
                      recurrenceWeekdays,
                    );
                    handleFieldChange(index, 'recurrencePattern', newPattern);
                  }}
                  disabled={disabled}
                  className="flex flex-wrap gap-4"
                >
                  {[
                    { value: 'none', label: '無し' },
                    { value: 'daily', label: '毎日' },
                    { value: 'weekly', label: '毎週' },
                    { value: 'biweekly', label: '隔週' },
                    { value: 'monthly', label: '毎月' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="flex items-center gap-2 text-sm cursor-pointer"
                    >
                      <RadioGroupItem
                        value={option.value}
                        id={`recurrence-${index}-${option.value}`}
                      />
                      {option.label}
                    </label>
                  ))}
                </RadioGroup>

                {/* 曜日（毎週/隔週の場合、同じ行に表示） */}
                {(recurrencePattern === 'weekly' || recurrencePattern === 'biweekly') && (
                  <>
                    <span className="text-gray-300 dark:text-gray-600">|</span>
                    {WEEKDAY_OPTIONS.map((opt) => {
                      const checked = recurrenceWeekdays.includes(opt.value);
                      return (
                        <div key={opt.value} className="flex items-center gap-2">
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => handleWeekdayToggle(index, opt.value)}
                              disabled={disabled}
                            />
                            {opt.label}
                          </label>
                          {opt.value === 'sun' && recurrencePattern === 'weekly' && (
                            <label className="flex items-center gap-2 text-sm cursor-pointer">
                              <Checkbox
                                checked={recurrenceWeekdays.includes('holiday')}
                                onCheckedChange={() => handleWeekdayToggle(index, 'holiday')}
                                disabled={disabled}
                              />
                              祝
                            </label>
                          )}
                        </div>
                      );
                    })}
                  </>
                )}
              </div>

              {/* 開始時刻 */}
              <div className="col-span-1">
                <label
                  className={cn(
                    'block text-sm font-medium mb-1',
                    startTimeError
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-gray-700 dark:text-gray-300',
                  )}
                >
                  開始時刻 <span className="text-red-500">*</span>
                </label>
                <TimeInput
                  value={schedule.startTime}
                  onChange={(value) => handleFieldChange(index, 'startTime', value)}
                  placeholder="09:00"
                  disabled={disabled}
                  error={!!startTimeError}
                />
                {startTimeError?.message && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {startTimeError.message}
                  </p>
                )}
              </div>

              {/* 終了時刻 */}
              <div className="col-span-1">
                <label
                  className={cn(
                    'block text-sm font-medium mb-1',
                    endTimeError
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-gray-700 dark:text-gray-300',
                  )}
                >
                  終了時刻 <span className="text-red-500">*</span>
                </label>
                <TimeInput
                  value={schedule.endTime}
                  onChange={(value) => handleFieldChange(index, 'endTime', value)}
                  placeholder="10:00"
                  disabled={disabled}
                  error={!!endTimeError}
                />
                {endTimeError?.message && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {endTimeError.message}
                  </p>
                )}
              </div>

              {/* 開始日 */}
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {recurrencePattern === 'none' ? '実施日' : '期間FROM'}
                </label>
                <DatePicker
                  value={
                    schedule.recurrenceStartAt
                      ? new Date(schedule.recurrenceStartAt + 'T00:00:00')
                      : null
                  }
                  onChange={(date) =>
                    handleFieldChange(
                      index,
                      'recurrenceStartAt',
                      date ? format(date, 'yyyy-MM-dd') : undefined,
                    )
                  }
                  disabled={disabled}
                  placeholder="日付を選択"
                />
              </div>

              {/* 終了日 */}
              {recurrencePattern !== 'none' && (
                <div className="col-span-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    期間TO
                  </label>
                  <DatePicker
                    value={
                      schedule.recurrenceEndAt
                        ? new Date(schedule.recurrenceEndAt + 'T00:00:00')
                        : null
                    }
                    onChange={(date) =>
                      handleFieldChange(
                        index,
                        'recurrenceEndAt',
                        date ? format(date, 'yyyy-MM-dd') : undefined,
                      )
                    }
                    disabled={disabled}
                    placeholder="日付を選択"
                  />
                </div>
              )}

              {/* 繰り返し回数 */}
              {recurrencePattern !== 'none' && (
                <div className="col-span-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    繰り返し回数
                  </label>
                  <Input
                    type="number"
                    value={schedule.recurrenceCount || ''}
                    onChange={(e) =>
                      handleFieldChange(
                        index,
                        'recurrenceCount',
                        e.target.value ? Number(e.target.value) : undefined,
                      )
                    }
                    placeholder="例: 10"
                    disabled={disabled}
                    min={1}
                  />
                </div>
              )}

              {/* 除外日 */}
              {recurrencePattern !== 'none' && (
                <div className="col-span-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    除外日
                  </label>
                  <Input
                    type="text"
                    value={schedule.exceptionDates || ''}
                    onChange={(e) => handleFieldChange(index, 'exceptionDates', e.target.value)}
                    placeholder="例: 2025-01-03,2025-01-10"
                    disabled={disabled}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAdd}
        disabled={disabled}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        スケジュールを追加
      </Button>
      {schedules.length === 0 && (
        <p className="text-sm text-gray-500">スケジュールが設定されていません</p>
      )}
    </div>
  );
}
