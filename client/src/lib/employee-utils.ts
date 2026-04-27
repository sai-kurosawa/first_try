import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';

export const employeeCreateSchema = z.object({
  name: z.string().min(1, '氏名は必須です'),
  email: z.string().email('正しいメールアドレスを入力してください'),
  password: z.string().min(8, 'パスワードは8文字以上で入力してください'),
  storeIds: z.array(z.string()).optional(),
  isOwner: z.boolean().optional(),
});

export const employeeUpdateSchema = z.object({
  name: z.string().min(1, '氏名は必須です'),
  email: z.string().email('正しいメールアドレスを入力してください'),
  password: z.string().optional(),
  storeIds: z.array(z.string()).optional(),
  isOwner: z.boolean().optional(),
});

export type EmployeeCreateFormData = z.infer<typeof employeeCreateSchema>;
export type EmployeeUpdateFormData = z.infer<typeof employeeUpdateSchema>;

export interface StoreOption {
  id: string;
  name: string;
}

export const createEmployeeCreateFields = (
  stores: StoreOption[],
): FieldConfig<EmployeeCreateFormData>[] => [
  {
    name: 'name',
    label: '氏名',
    type: 'text',
    placeholder: '山田 太郎',
  },
  {
    name: 'email',
    label: 'メールアドレス',
    type: 'email',
    placeholder: 'example@mail.com',
  },
  {
    name: 'password',
    label: 'パスワード',
    type: 'password',
    placeholder: '変更時のみ入力（新規は必須）',
  },
  {
    name: 'storeIds',
    label: '所属店舗',
    type: 'checkboxes',
    options: stores.map((store) => ({ value: store.id, label: store.name })),
    description: '複数選択可能',
  },
  {
    name: 'isOwner',
    label: '組織オーナー',
    type: 'boolean',
    description: '組織の全店舗のデータにアクセス可能になります',
  },
];

export const createEmployeeUpdateFields = (
  stores: StoreOption[],
): FieldConfig<EmployeeUpdateFormData>[] => [
  {
    name: 'name',
    label: '氏名',
    type: 'text',
    placeholder: '山田 太郎',
  },
  {
    name: 'email',
    label: 'メールアドレス',
    type: 'email',
    placeholder: 'example@mail.com',
  },
  {
    name: 'password',
    label: 'パスワード',
    type: 'password',
    placeholder: '変更時のみ入力',
  },
  {
    name: 'storeIds',
    label: '所属店舗',
    type: 'checkboxes',
    options: stores.map((store) => ({ value: store.id, label: store.name })),
    description: '複数選択可能',
  },
  {
    name: 'isOwner',
    label: '組織オーナー',
    type: 'boolean',
    description: '組織の全店舗のデータにアクセス可能になります',
  },
];

// 後方互換性のため、静的なフィールド定義も残す
export const employeeCreateFields: FieldConfig<EmployeeCreateFormData>[] =
  createEmployeeCreateFields([]);
export const employeeUpdateFields: FieldConfig<EmployeeUpdateFormData>[] =
  createEmployeeUpdateFields([]);
