import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';

const optionalString = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : v),
  z.string().optional(),
);

export const sessionCreateSchema = z
  .object({
    courseId: z.string().optional(),
    scheduleId: z.string().min(1, 'メニュースケジュールは必須です'),
    date: z.date(),
    startTime: z.string().min(1, '開始時間は必須です'),
    endTime: z.string().min(1, '終了時間は必須です'),
    isActive: z.boolean().default(true),
  })
  .refine(
    (val) => {
      if (!val.date || !val.startTime || !val.endTime) return true;
      // 時間の比較（HH:mm形式）
      const [startHour, startMin] = val.startTime.split(':').map(Number);
      const [endHour, endMin] = val.endTime.split(':').map(Number);
      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;
      return startMinutes < endMinutes;
    },
    {
      message: '開始時間は終了時間より前である必要があります',
      path: ['endTime'],
    },
  );

const optionalDate = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : v),
  z.date().nullable().optional(),
);

export const sessionUpdateSchema = z
  .object({
    scheduleId: optionalString,
    date: optionalDate,
    startTime: optionalString,
    endTime: optionalString,
    isActive: z.boolean().optional(),
  })
  .refine(
    (val) => {
      if (!val.date || !val.startTime || !val.endTime) return true;
      // 時間の比較（HH:mm形式）
      const [startHour, startMin] = val.startTime.split(':').map(Number);
      const [endHour, endMin] = val.endTime.split(':').map(Number);
      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;
      return startMinutes < endMinutes;
    },
    {
      message: '開始時間は終了時間より前である必要があります',
      path: ['endTime'],
    },
  );

export type SessionCreateFormData = z.infer<typeof sessionCreateSchema>;
export type SessionUpdateFormData = z.infer<typeof sessionUpdateSchema>;

export const sessionCreateFields: FieldConfig<SessionCreateFormData>[] = [
  {
    name: 'courseId',
    label: 'メニュー',
    type: 'select',
    placeholder: 'メニューを選択',
    options: [],
  },
  {
    name: 'scheduleId',
    label: 'メニュースケジュール',
    type: 'select',
    placeholder: 'メニュースケジュールを選択',
    options: [],
  },
  {
    name: 'date',
    label: '実施日',
    type: 'datepicker',
  },
  {
    name: 'startTime',
    label: '開始時間',
    type: 'time',
  },
  {
    name: 'endTime',
    label: '終了時間',
    type: 'time',
  },
  {
    name: 'isActive',
    label: '有効',
    type: 'boolean',
  },
];

export const sessionUpdateFields: FieldConfig<SessionUpdateFormData>[] = [
  {
    name: 'date',
    label: '実施日',
    type: 'datepicker',
  },
  {
    name: 'startTime',
    label: '開始時間',
    type: 'time',
  },
  {
    name: 'endTime',
    label: '終了時間',
    type: 'time',
  },
  {
    name: 'isActive',
    label: '有効',
    type: 'boolean',
  },
];
