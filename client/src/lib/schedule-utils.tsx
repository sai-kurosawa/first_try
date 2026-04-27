import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/common/DatePicker';
import { WEEKDAY_JP_SHORT, WEEKDAY_OPTIONS } from '@/lib/calendar-utils';

const optionalString = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : v),
  z.string().optional(),
);

const optionalNumber = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
  z.number().nonnegative().optional(),
);

const optionalDate = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : v),
  z.date().nullable().optional(),
);

const recurrenceWeekdayEnum = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'holiday']);

const RECURRENCE_PATTERN_LABELS: Record<string, string> = {
  none: 'なし',
  daily: '毎日',
  weekly: '毎週',
  biweekly: '隔週',
  monthly: '毎月',
};

/**
 * 曜日の表示順序（月〜日、最後に祝日）
 */
const WEEKDAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'holiday'] as const;

/**
 * 曜日配列を正しい順序でソートする（月〜日、最後に祝日）
 */
function sortWeekdays(weekdays: string[]): string[] {
  const ordered: string[] = [];
  const holidayIndex = weekdays.indexOf('holiday');

  // 通常の曜日を順序通りに追加
  for (const day of WEEKDAY_ORDER) {
    if (day !== 'holiday' && weekdays.includes(day)) {
      ordered.push(day);
    }
  }

  // 祝日を最後に追加
  if (holidayIndex !== -1) {
    ordered.push('holiday');
  }

  return ordered;
}

/**
 * recurrencePattern を日本語の「繰り返し方法」表記に変換する。
 * 例: "weekly:mon,wed" → "毎週(月・水)", "daily" → "毎日", undefined → "なし"
 */
export function formatRecurrenceLabel(recurrencePattern?: string | null): string {
  if (!recurrencePattern || recurrencePattern === 'none') {
    return RECURRENCE_PATTERN_LABELS.none;
  }
  const [type, weekdaysStr] = recurrencePattern.split(':');
  const t = type.trim().toLowerCase();
  const base = RECURRENCE_PATTERN_LABELS[t] ?? t;
  if ((t === 'weekly' || t === 'biweekly') && weekdaysStr?.trim()) {
    const weekdays = weekdaysStr
      .split(',')
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean);
    const sortedWeekdays = sortWeekdays(weekdays);
    const days = sortedWeekdays.map((d) => WEEKDAY_JP_SHORT[d]).filter(Boolean);
    if (days.length > 0) {
      return `${base}(${days.join('・')})`;
    }
  }
  return base;
}

export const scheduleCreateSchema = z
  .object({
    courseId: z.string().min(1, 'メニューは必須です'),
    startTime: z
      .string()
      .min(1, '開始時刻は必須です')
      .regex(
        /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/,
        '開始時刻はHH:mm形式で入力してください（例: 10:00）',
      ),
    endTime: z
      .string()
      .min(1, '終了時刻は必須です')
      .regex(
        /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/,
        '終了時刻はHH:mm形式で入力してください（例: 11:00）',
      ),
    recurrencePattern: z.enum(['none', 'daily', 'weekly', 'biweekly', 'monthly']).default('none'),
    recurrenceWeekdays: z.array(recurrenceWeekdayEnum).optional(),
    recurrenceStartAt: optionalDate,
    recurrenceEndAt: optionalDate,
    recurrenceCount: optionalNumber,
    exceptionDates: optionalString,
  })
  .refine(
    (val) =>
      val.recurrencePattern !== 'weekly' && val.recurrencePattern !== 'biweekly'
        ? true
        : !!val.recurrenceWeekdays && val.recurrenceWeekdays.length > 0,
    {
      message: '毎週/隔週の場合は曜日を1つ以上選択してください',
      path: ['recurrenceWeekdays'],
    },
  )
  .refine(
    (val) => {
      if (!val.startTime || !val.endTime) return true;
      const [startHour, startMin] = val.startTime.split(':').map(Number);
      const [endHour, endMin] = val.endTime.split(':').map(Number);
      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;
      return startMinutes < endMinutes;
    },
    {
      message: '開始時刻は終了時刻より前である必要があります',
      path: ['endTime'],
    },
  );

export const scheduleUpdateSchema = scheduleCreateSchema;

export type ScheduleCreateFormData = z.infer<typeof scheduleCreateSchema>;
export type ScheduleUpdateFormData = z.infer<typeof scheduleUpdateSchema>;

export const scheduleCreateFields: FieldConfig<ScheduleCreateFormData>[] = [
  {
    name: 'courseId',
    label: 'メニュー',
    type: 'select',
    placeholder: 'メニューを選択',
    options: [],
  },
  {
    name: 'recurrencePattern',
    label: '繰り返しパターン',
    type: 'radio',
    options: [
      { value: 'none', label: '無し' },
      { value: 'daily', label: '毎日' },
      { value: 'weekly', label: '毎週' },
      { value: 'biweekly', label: '隔週' },
      { value: 'monthly', label: '毎月' },
    ],
  },
  {
    name: 'recurrenceWeekdays',
    label: '曜日（毎週/隔週の場合）',
    render: ({ field, form }) => {
      if (!form) return null;
      const recurrencePattern = form.watch('recurrencePattern');
      const isVisible = recurrencePattern === 'weekly' || recurrencePattern === 'biweekly';
      if (!isVisible) return null;

      const currentValue = (field.value as string[]) || [];

      return (
        <div className="flex flex-wrap gap-3">
          {WEEKDAY_OPTIONS.map((opt) => {
            const checked = currentValue.includes(opt.value);
            return (
              <div key={opt.value} className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(val) => {
                      const newValue = val
                        ? [...currentValue, opt.value]
                        : currentValue.filter((v) => v !== opt.value);
                      field.onChange(newValue);
                    }}
                  />
                  {opt.label}
                </label>
                {/* 日曜日の隣に「祝」を追加 */}
                {opt.value === 'sun' && (
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox
                      checked={currentValue.includes('holiday')}
                      onCheckedChange={(val) => {
                        const newValue = val
                          ? [...currentValue, 'holiday']
                          : currentValue.filter((v) => v !== 'holiday');
                        field.onChange(newValue);
                      }}
                    />
                    祝
                  </label>
                )}
              </div>
            );
          })}
        </div>
      );
    },
    description: '毎週/隔週を選んだ場合に指定してください',
  },
  {
    name: 'recurrenceStartAt',
    label: '開始日',
    type: 'datepicker',
    halfWidth: true,
    render: ({ field, form }) => {
      if (!form) return null;
      const recurrencePattern = form.watch('recurrencePattern');
      const label = recurrencePattern === 'none' ? '実施日' : '開始日';
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {label}
          </label>
          <DatePicker
            value={field.value as Date | null}
            onChange={field.onChange}
            placeholder="日付を選択"
          />
        </div>
      );
    },
  },
  {
    name: 'recurrenceEndAt',
    label: '終了日',
    type: 'datepicker',
    halfWidth: true,
    render: ({ field, form }) => {
      if (!form) return null;
      const recurrencePattern = form.watch('recurrencePattern');
      if (recurrencePattern === 'none') return null;
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            終了日
          </label>
          <DatePicker
            value={field.value as Date | null}
            onChange={field.onChange}
            placeholder="日付を選択"
          />
        </div>
      );
    },
  },
  {
    name: 'startTime',
    label: '開始時刻',
    type: 'time',
    description: '例: 10:00',
    halfWidth: true,
  },
  {
    name: 'endTime',
    label: '終了時刻',
    type: 'time',
    description: '例: 11:00',
    halfWidth: true,
  },
  {
    name: 'recurrenceCount',
    label: '繰り返し回数',
    type: 'number',
    placeholder: '例) 10',
    halfWidth: true,
    render: ({ field, form }) => {
      if (!form) return null;
      const recurrencePattern = form.watch('recurrencePattern');
      if (recurrencePattern === 'none') return null;
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            繰り返し回数
          </label>
          <Input
            type="number"
            value={(field.value as number | undefined) ?? ''}
            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
            placeholder="例) 10"
            min={1}
          />
        </div>
      );
    },
  },
  {
    name: 'exceptionDates',
    label: '除外日',
    type: 'text',
    placeholder: 'カンマ区切りで指定 (例: 2025-01-03,2025-01-10)',
    halfWidth: true,
    render: ({ field, form }) => {
      if (!form) return null;
      const recurrencePattern = form.watch('recurrencePattern');
      if (recurrencePattern === 'none') return null;
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            除外日
          </label>
          <Input
            type="text"
            value={(field.value as string) ?? ''}
            onChange={field.onChange}
            placeholder="カンマ区切りで指定 (例: 2025-01-03,2025-01-10)"
          />
        </div>
      );
    },
  },
];

export const scheduleUpdateFields: FieldConfig<ScheduleUpdateFormData>[] = scheduleCreateFields;
