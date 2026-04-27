import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';

export const categorySchema = z
  .object({
    name: z
      .string()
      .min(1, 'メニューカテゴリ名を入力してください')
      .max(255, 'メニューカテゴリ名は255文字以内で入力してください'),
    storeId: z.string().min(1, '店舗を選択してください'),
    rank: z.coerce
      .number()
      .int('並び順は整数で入力してください')
      .min(0, '並び順は0以上で入力してください')
      .default(0),
    validStartAt: z.date().nullable().optional(),
    validEndAt: z.date().nullable().optional(),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.validStartAt && data.validEndAt && data.validStartAt > data.validEndAt) {
        return false;
      }
      return true;
    },
    {
      message: '有効期限開始日は終了日より前である必要があります',
      path: ['validEndAt'],
    },
  );

export type CategoryFormData = z.infer<typeof categorySchema>;

export const categoryFields: FieldConfig<CategoryFormData>[] = [
  {
    name: 'isActive',
    label: 'ステータス',
    type: 'boolean',
    description: '有効/無効を切り替え',
  },
  {
    name: 'name',
    label: 'メニューカテゴリ名 *',
    type: 'text',
    placeholder: 'メニューカテゴリ名を入力',
    description: 'メニューカテゴリ名を入力してください',
  },
  {
    name: 'storeId',
    label: '店舗 *',
    type: 'select',
    placeholder: '店舗を選択',
    options: [],
  },
  {
    name: 'validStartAt',
    label: '有効期限開始日',
    type: 'datepicker',
    placeholder: '開始日を選択',
    halfWidth: true,
  },
  {
    name: 'validEndAt',
    label: '有効期限終了日',
    type: 'datepicker',
    placeholder: '終了日を選択',
    halfWidth: true,
  },
  {
    name: 'rank',
    label: '並び順',
    type: 'number',
    placeholder: '0',
    description: '数値が小さいほど上に表示されます',
    halfWidth: true,
    step: 1,
  },
];
