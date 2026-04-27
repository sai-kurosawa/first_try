import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';

export const holidaySchema = z.object({
  name: z
    .string()
    .min(1, '祝日名を入力してください')
    .max(255, '祝日名は255文字以内で入力してください'),
  storeId: z.string().min(1, '店舗を選択してください'),
  date: z.date({
    message: '日付を選択してください',
  }),
});

export type HolidayFormData = z.infer<typeof holidaySchema>;

export const holidayFields: FieldConfig<HolidayFormData>[] = [
  {
    name: 'name',
    label: '祝日名 *',
    type: 'text',
    placeholder: '祝日名を入力',
    description: '祝日名を入力してください（例：元日、建国記念の日）',
  },
  {
    name: 'date',
    label: '日付 *',
    type: 'datepicker',
    placeholder: '日付を選択',
    description: '祝日の日付を選択してください',
  },
  {
    name: 'storeId',
    label: '店舗 *',
    type: 'select',
    placeholder: '店舗を選択',
    options: [],
  },
];
