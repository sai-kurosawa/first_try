import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';
import { REFERRAL_SOURCE_OPTIONS, PURPOSE_OPTIONS } from '@/lib/booking-constants';

/**
 * 予約の新規作成スキーマ
 */
export const reservationCreateSchema = z.object({
  sessionId: z.string().min(1, '予約枠IDは必須です'),
  name: z.string().min(1, '名前は必須です'),
  email: z.string().email('正しいメールアドレスを入力してください'),
  phone: z.string().optional(),
  nameKana: z.string().optional(),
  gender: z.string().optional(),
  birthDate: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : v),
    z.date().nullable().optional(),
  ),
  age: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : v),
    z.coerce.number().int().min(0).max(120).nullable().optional(),
  ),
  notes: z.string().optional(),
  referralSource: z.string().optional(),
  referralSourceOther: z.string().optional(),
  purpose: z.string().optional(),
  purposeOther: z.string().optional(),
  isOptIn: z.boolean().optional(),
  courseId: z.string().optional(),
  participantCount: z.coerce.number().min(1, '参加人数は1以上で入力してください'),
  selectedOptions: z.string().optional(),
});

/**
 * 予約の更新スキーマ
 */
export const reservationUpdateSchema = z.object({
  name: z.string().optional(),
  email: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().email('正しいメールアドレスを入力してください').optional(),
  ),
  phone: z.string().optional(),
  nameKana: z.string().optional(),
  gender: z.string().optional(),
  birthDate: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : v),
    z.date().nullable().optional(),
  ),
  age: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : v),
    z.coerce.number().int().min(0).max(120).nullable().optional(),
  ),
  notes: z.string().optional(),
  referralSource: z.string().optional(),
  referralSourceOther: z.string().optional(),
  purpose: z.string().optional(),
  purposeOther: z.string().optional(),
  isOptIn: z.boolean().optional(),
  participantCount: z.coerce.number().min(1, '参加人数は1以上で入力してください').optional(),
  status: z.enum(['NEW', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).optional(),
  selectedOptions: z.string().optional(),
});

export type ReservationCreateFormData = z.infer<typeof reservationCreateSchema>;
export type ReservationUpdateFormData = z.infer<typeof reservationUpdateSchema>;

const statusOptions = [
  { value: 'NEW', label: '新規' },
  { value: 'COMPLETED', label: '完了' },
  { value: 'CANCELLED', label: 'キャンセル（お客様都合）' },
  { value: 'NO_SHOW', label: 'キャンセル（無断）' },
];

/**
 * 予約フォームのフィールド定義（新規作成）
 */
const genderOptions = [
  { value: '男性', label: '男性' },
  { value: '女性', label: '女性' },
];

const referralSourceOptions = REFERRAL_SOURCE_OPTIONS.map((o) => ({ value: o, label: o }));
const purposeOptions = PURPOSE_OPTIONS.map((o) => ({ value: o, label: o }));

export const reservationCreateFields: FieldConfig<ReservationCreateFormData>[] = [
  {
    name: 'courseId',
    label: 'メニュー',
    type: 'select',
    placeholder: 'メニューを選択',
    options: [],
  },
  {
    name: 'sessionId',
    label: '予約枠',
    type: 'select',
    placeholder: '予約枠を選択',
    options: [],
  },
  {
    name: 'name',
    label: '名前',
    type: 'text',
    placeholder: '名前を入力',
  },
  {
    name: 'nameKana',
    label: '名前(カナ)',
    type: 'text',
    placeholder: '名前(カナ)を入力',
  },
  {
    name: 'gender',
    label: '性別',
    type: 'select',
    placeholder: '性別を選択',
    options: genderOptions,
  },
  {
    name: 'birthDate',
    label: '生年月日',
    type: 'datepicker',
    placeholder: '生年月日を選択',
  },
  {
    name: 'age' as any,
    label: '年齢',
    type: 'number',
    placeholder: '年齢を入力（0〜120）',
  },
  {
    name: 'email',
    label: 'メールアドレス',
    type: 'text',
    placeholder: 'メールアドレスを入力',
  },
  {
    name: 'phone',
    label: '電話番号',
    type: 'text',
    placeholder: '電話番号を入力',
  },
  {
    name: 'notes',
    label: '備考',
    type: 'textarea',
    placeholder: '備考を入力',
  },
  {
    name: 'referralSource',
    label: '何を見てお申込されましたか？',
    type: 'select',
    placeholder: '選択してください',
    options: referralSourceOptions,
  },
  {
    name: 'referralSourceOther',
    label: '何を見て（その他詳細）',
    type: 'text',
    placeholder: '具体的にご記入ください',
  },
  {
    name: 'purpose',
    label: '目的・期待する効果は？',
    type: 'select',
    placeholder: '選択してください',
    options: purposeOptions,
  },
  {
    name: 'purposeOther',
    label: '目的（その他詳細）',
    type: 'text',
    placeholder: '具体的にご記入ください',
  },
  {
    name: 'isOptIn',
    label: 'マーケティング同意',
    type: 'boolean',
  },
  { name: 'participantCount', label: '参加人数', type: 'number', placeholder: '1' },
  {
    name: 'selectedOptions',
    label: '選択オプション（JSON形式）',
    type: 'textarea',
    placeholder: '{"key": "value"}',
  },
];

/**
 * 予約フォームのフィールド定義（更新）
 */
export const reservationUpdateFields: FieldConfig<ReservationUpdateFormData>[] = [
  { name: 'name', label: '名前', type: 'text', placeholder: '名前を入力' },
  { name: 'nameKana', label: '名前(カナ)', type: 'text', placeholder: '名前(カナ)を入力' },
  {
    name: 'gender',
    label: '性別',
    type: 'select',
    placeholder: '性別を選択',
    options: genderOptions,
  },
  { name: 'birthDate', label: '生年月日', type: 'datepicker', placeholder: '生年月日を選択' },
  { name: 'age' as any, label: '年齢', type: 'number', placeholder: '年齢を入力（0〜120）' },
  { name: 'email', label: 'メールアドレス', type: 'text', placeholder: 'メールアドレスを入力' },
  { name: 'phone', label: '電話番号', type: 'text', placeholder: '電話番号を入力' },
  { name: 'notes', label: '備考', type: 'textarea', placeholder: '備考を入力' },
  {
    name: 'referralSource',
    label: '何を見てお申込されましたか？',
    type: 'select',
    placeholder: '選択してください',
    options: referralSourceOptions,
  },
  {
    name: 'referralSourceOther',
    label: '何を見て（その他詳細）',
    type: 'text',
    placeholder: '具体的にご記入ください',
  },
  {
    name: 'purpose',
    label: '目的・期待する効果は？',
    type: 'select',
    placeholder: '選択してください',
    options: purposeOptions,
  },
  {
    name: 'purposeOther',
    label: '目的（その他詳細）',
    type: 'text',
    placeholder: '具体的にご記入ください',
  },
  { name: 'isOptIn', label: 'マーケティング同意', type: 'boolean' },
  { name: 'participantCount', label: '参加人数', type: 'number', placeholder: '1' },
  { name: 'status', label: 'ステータス', type: 'select', options: statusOptions },
  {
    name: 'selectedOptions',
    label: '選択オプション（JSON形式）',
    type: 'textarea',
    placeholder: '{"key": "value"}',
  },
];
