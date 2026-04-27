import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';
import {
  ReservationFormFieldsEditor,
  ReservationFormField,
} from '@/components/courses/ReservationFormFieldsEditor';
import { SchedulesFormEditor, ScheduleFormInput } from '@/components/courses/SchedulesFormEditor';
import { Input } from '@/components/ui/input';
import { extractYouTubeVideoId } from '@/lib/youtube-utils';

/**
 * メニューの基本スキーマ定義（refine適用前）
 */
const baseCourseObjectSchema = z.object({
  name: z.string().min(1, 'メニュー名は必須です'),
  description: z.string().min(1, '説明は必須です'),
  categoryId: z.string().optional(),
  storeId: z.string().min(1, '店舗を選択してください'),
  rank: z.coerce
    .number()
    .int('並び順は整数で入力してください')
    .min(0, '並び順は0以上で入力してください')
    .default(0),
  capacity: z.coerce.number().min(1, '定員は1以上で入力してください'),
  duration: z.coerce
    .number()
    .min(0, '所要時間は0以上で入力してください')
    .refine((v) => v % 15 === 0, { message: '所要時間は15分間隔で入力してください' }),
  basePrice: z.coerce
    .number()
    .int('基本料金は整数のみ入力できます')
    .min(0, '料金は0以上で入力してください'),
  requirements: z.string().optional(),
  itemsToBring: z.string().optional(),
  notes: z.string().optional(),
  imageUrl: z.string().optional(),
  videoUrl: z
    .string()
    .optional()
    .refine((val) => !val || extractYouTubeVideoId(val) !== null, {
      message: '有効なYouTube URLを入力してください',
    }),
  courseListImageUrl: z.string().optional(),
  courseListDescription: z.string().optional(),
  isActive: z.coerce.boolean().default(true),
  validStartAt: z.date().nullable().optional(),
  validEndAt: z.date().nullable().optional(),
  isCancellable: z.coerce.boolean().default(false),
  cancelHours: z.coerce.number().min(0).optional(),
  acceptStartDays: z.coerce.number().min(0).optional(),
  acceptHours: z.coerce.number().min(0).optional(),
  showName: z.coerce.boolean().default(true),
  showNameKana: z.coerce.boolean().default(false),
  showGender: z.coerce.boolean().default(false),
  showBirthDate: z.coerce.boolean().default(false),
  showAge: z.coerce.boolean().default(false),
  showPhone: z.coerce.boolean().default(true),
  showNotes: z.coerce.boolean().default(true),
  showReferralSource: z.coerce.boolean().default(false),
  showPurpose: z.coerce.boolean().default(false),
  showParticipantCount: z.coerce.boolean().default(true),
  bookingPageDescription: z.string().optional(),
  reservationFormFields: z
    .array(
      z.object({
        label: z.string().min(1, 'ラベルは必須です'),
        type: z.enum(['text', 'email', 'tel', 'number', 'textarea', 'select', 'checkbox', 'radio']),
        required: z.boolean().default(false),
        options: z.string().optional(),
      }),
    )
    .optional(),
  confirmationMailTemplateId: z.string().optional(),
  cancelMailTemplateId: z.string().optional(),
  reminderMailTemplates: z
    .array(
      z.object({
        mailTemplateId: z.string().min(1, 'メールテンプレートIDは必須です'),
        hoursBefore: z.coerce.number().min(0, '送信時間は0以上で入力してください'),
      }),
    )
    .optional(),
  schedules: z
    .array(
      z.object({
        id: z.string().optional(),
        startTime: z
          .string()
          .regex(
            /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/,
            '開始時刻はHH:mm形式で入力してください',
          ),
        endTime: z
          .string()
          .regex(
            /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/,
            '終了時刻はHH:mm形式で入力してください',
          ),
        recurrencePattern: z.string().optional(),
        recurrenceStartAt: z.string().optional(),
        recurrenceEndAt: z.string().optional(),
        recurrenceCount: z.coerce.number().optional(),
        exceptionDates: z.string().optional(),
      }),
    )
    .optional(),
});

/**
 * 日付のバリデーション（共通）
 */
const dateValidationRefine = <T extends z.ZodType<any>>(schema: T) =>
  schema.refine(
    (val: { validStartAt?: Date | null; validEndAt?: Date | null }) => {
      if (!val.validStartAt || !val.validEndAt) return true;
      return val.validStartAt <= val.validEndAt;
    },
    {
      message: '公開開始日は公開終了日より前である必要があります',
      path: ['validEndAt'],
    },
  );

// 新規作成用スキーマ（storeIdをオプショナルにする）
export const courseCreateSchema = dateValidationRefine(
  baseCourseObjectSchema.extend({
    storeId: z.string().optional(),
  }),
);

// 更新用スキーマ（storeIdは必須のまま）
export const courseUpdateSchema = dateValidationRefine(baseCourseObjectSchema);

export type CourseFormData = z.infer<typeof courseUpdateSchema>;
export type CourseCreateFormData = z.infer<typeof courseCreateSchema>;
export type CourseUpdateFormData = z.infer<typeof courseUpdateSchema>;

/**
 * メニューフォームのフィールド定義
 * 新規作成・更新で共通のフィールドを使用
 */
export const courseFields: FieldConfig<CourseCreateFormData>[] = [
  { name: 'name', label: 'メニュー名', type: 'text', placeholder: '例) ヨガ入門' },
  { name: 'description', label: '説明', type: 'richtext', placeholder: 'メニューの概要' },
  {
    name: 'storeId',
    label: '店舗',
    type: 'select',
    placeholder: '店舗を選択',
    options: [],
  },
  {
    name: 'rank',
    label: '並び順',
    type: 'number',
    placeholder: '0',
    description: '数値が小さいほど上に表示されます',
    colSpan: 3,
    step: 1,
  },
  { name: 'capacity', label: '定員', type: 'number', placeholder: '10', colSpan: 3 },
  {
    name: 'duration',
    label: '所要時間(分)',
    type: 'number',
    placeholder: '60',
    colSpan: 3,
    description: '15分間隔で設定してください（矢印で15分刻み）',
    render: ({ field }) => {
      const displayValue = field.value === '' ? '' : Number(field.value);
      return (
        <Input
          type="number"
          min={0}
          step={15}
          placeholder="60"
          className="mt-1"
          value={Number.isNaN(displayValue) ? '' : displayValue}
          onChange={(e) => {
            if (e.target.value === '') {
              field.onChange('');
              return;
            }
            const v = Number(e.target.value);
            if (Number.isNaN(v)) {
              field.onChange('');
              return;
            }
            const rounded = Math.max(0, Math.round(v / 15) * 15);
            field.onChange(rounded);
          }}
        />
      );
    },
  },
  {
    name: 'basePrice',
    label: '基本料金',
    type: 'number',
    placeholder: '0',
    colSpan: 3,
    step: 1,
  },
  { name: 'requirements', label: '参加条件', type: 'richtext', placeholder: '任意', colSpan: 4 },
  { name: 'itemsToBring', label: '持ち物', type: 'richtext', placeholder: '任意', colSpan: 4 },
  { name: 'notes', label: '補足', type: 'richtext', placeholder: '任意', colSpan: 4 },
  {
    name: 'imageUrl',
    label: '画像',
    type: 'image',
    placeholder: '画像をアップロード',
    maxImages: 1,
    aspectRatio: 'auto',
  },
  {
    name: 'videoUrl',
    label: 'YouTube動画URL',
    type: 'text',
    placeholder: 'https://www.youtube.com/watch?v=...',
  },
  {
    name: 'isCancellable',
    label: 'キャンセル可能',
    type: 'boolean',
    colSpan: 3,
    description: 'お客様が直接キャンセルできるかの設定をします',
  },
  {
    name: 'cancelHours',
    label: 'キャンセル可能終了時間',
    type: 'number',
    placeholder: '例) 24',
    colSpan: 3,
    description: 'メニュー開始何時間前までキャンセル可能かの設定をします',
  },
  {
    name: 'acceptStartDays',
    label: '予約受付開始日',
    type: 'number',
    placeholder: '例) 7',
    colSpan: 3,
    description: 'メニュー日の何日前から予約可能かの設定をします',
  },
  {
    name: 'acceptHours',
    label: '予約受付終了時間',
    type: 'number',
    placeholder: '例) 2',
    colSpan: 3,
    description: 'メニュー日時の何時間前まで予約可能かの設定をします',
  },
  {
    name: 'isActive',
    label: 'ステータス',
    type: 'boolean',
    colSpan: 4,
    description: '有効/無効を切り替え',
  },
  {
    name: 'validStartAt',
    label: '公開開始日',
    type: 'datepicker',
    halfWidth: true,
    colSpan: 4,
    description: '空欄の場合、常時公開されます',
  },
  {
    name: 'validEndAt',
    label: '公開終了日',
    type: 'datepicker',
    halfWidth: true,
    colSpan: 4,
    description: '空欄の場合、常時公開されます',
  },

  {
    name: 'courseListImageUrl',
    label: 'コース一覧用画像',
    type: 'image',
    placeholder: '画像をアップロード',
    description: '推奨サイズ: 512 × 512px（正方形）',
    maxImages: 1,
    aspectRatio: 'square',
    group: {
      id: 'courseList',
      label: 'コース一覧画面用設定',
      wrapperClassName:
        'bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4',
      labelClassName: 'font-semibold text-base text-gray-900 dark:text-gray-100',
    },
  },
  {
    name: 'courseListDescription',
    label: 'コース一覧用説明',
    type: 'richtext',
    placeholder: 'コース一覧に表示する説明を入力',
    group: { id: 'courseList' },
  },
  {
    name: 'bookingPageDescription',
    label: '予約入力画面説明',
    type: 'richtext',
    placeholder: '予約入力画面に表示する説明テキストを入力',
    description: '予約申し込み画面のタイトル下に表示されます。空の場合は表示されません。',
    group: {
      id: 'showFields',
      label: '予約フォーム設定',
      description: '予約フォームの表示設定をします',
      wrapperClassName:
        'bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4',
      labelClassName: 'font-semibold text-base text-gray-900 dark:text-gray-100',
    },
  },
  {
    name: 'showName',
    label: 'お名前を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームにお名前欄を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'showNameKana',
    label: 'お名前(カナ)を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームにお名前(カナ)欄を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'showGender',
    label: '性別を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに性別欄を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'showBirthDate',
    label: '生年月日を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに生年月日欄を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'showAge',
    label: '年齢を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに年齢欄を表示します（0〜120歳）',
    group: { id: 'showFields' },
  },
  {
    name: 'showPhone',
    label: '電話番号を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに電話番号欄を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'showParticipantCount',
    label: '参加人数を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに参加人数欄を表示します（非表示の場合は1名として扱います）',
    group: { id: 'showFields' },
  },
  {
    name: 'showReferralSource',
    label: '「何を見て」を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに「何を見てお申込されましたか？」を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'showPurpose',
    label: '「目的」を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに「目的・期待する効果は？」を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'reservationFormFields',
    label: '予約時追加入力項目',
    description: 'お客様が予約時に追加で入力を求める項目を設定をします',
    group: { id: 'showFields' },
    wrapperClassName:
      'bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4',
    labelClassName: 'font-semibold text-base text-gray-900 dark:text-gray-100',
    render: ({ field, form }) => {
      const fieldErrors = form?.formState?.errors?.reservationFormFields;
      return (
        <ReservationFormFieldsEditor
          value={(field.value as ReservationFormField[]) || []}
          onChange={(value) => field.onChange(value)}
          errors={Array.isArray(fieldErrors) ? (fieldErrors as any) : undefined}
        />
      );
    },
  },
  {
    name: 'showNotes',
    label: '備考欄を表示',
    type: 'boolean',
    colSpan: 3,
    description: '予約フォームに備考欄を表示します',
    group: { id: 'showFields' },
  },
  {
    name: 'confirmationMailTemplateId',
    label: '確認メールテンプレート',
    type: 'select',
    placeholder: 'メールテンプレートを選択（未選択の場合はデフォルトメール）',
    options: [],
    description: '予約時に送信するメールテンプレートを選択します',
    group: {
      id: 'mailTemplates',
      label: 'メールテンプレート設定',
      wrapperClassName:
        'bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4',
      labelClassName: 'font-semibold text-base text-gray-900 dark:text-gray-100',
    },
  },
  {
    name: 'cancelMailTemplateId',
    label: 'キャンセルメールテンプレート',
    type: 'select',
    placeholder: 'メールテンプレートを選択（未選択の場合はメール送信なし）',
    options: [],
    description: '予約キャンセル時に送信するメールテンプレートを選択します',
    group: { id: 'mailTemplates' },
  },
  {
    name: 'reminderMailTemplates',
    label: 'リマインダーメールテンプレート',
    render: undefined, // レンダリングは各画面で実装
    description: '予約リマインダーとして送信するメールテンプレートを設定します',
    group: { id: 'mailTemplates' },
  },
  {
    name: 'schedules',
    label: 'メニュースケジュール',
    description: 'メニューのスケジュールを設定します',
    wrapperClassName:
      'bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-4',
    labelClassName: 'font-semibold text-base text-gray-900 dark:text-gray-100',
    render: ({ field, form }) => {
      const fieldErrors = form?.formState?.errors?.schedules;
      return (
        <SchedulesFormEditor
          value={(field.value as ScheduleFormInput[]) || []}
          onChange={(value) => field.onChange(value)}
          errors={Array.isArray(fieldErrors) ? (fieldErrors as any) : undefined}
        />
      );
    },
  },
];

// 後方互換性のため、別名をエクスポート
export const courseCreateFields = courseFields;
export const courseUpdateFields = courseFields;
