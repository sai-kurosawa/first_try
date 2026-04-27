import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';
import { PREFECTURE_OPTIONS } from '@/lib/prefectures';

export const storeSchema = z
  .object({
    code: z
      .string()
      .min(1, '店舗コードは必須です')
      .regex(
        /^[a-zA-Z0-9][a-zA-Z0-9-]*$/,
        '店舗コードは英数字・ハイフンのみ使用可能です（先頭にハイフンは使用できません）',
      ),
    name: z.string().min(1, '店舗名は必須です'),
    email: z
      .array(z.string().email('有効なメールアドレスを入力してください'))
      .max(10, 'メールアドレスは最大10件まで登録できます')
      .optional()
      .default([]),
    postalCode: z.string().optional(),
    prefecture: z.string().min(1, '都道府県は必須です'),
    address: z.string().min(1, '住所は必須です'),
    phone: z.string().min(1, '電話番号は必須です'),
    logo: z.string().optional(),
    imageUrl: z.string().optional(),
    courseListImageUrl: z.string().optional(),
    courseListDescription: z.string().optional(),
    siteName: z.string().optional(),
    description: z.string().optional(),
    mainColor: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'カラーコードは#RRGGBB形式で入力してください')
      .optional()
      .or(z.literal('')),
    returnUrl: z.string().url('有効なURLを入力してください').optional().or(z.literal('')),
    contactUrl: z.string().url('有効なURLを入力してください').optional().or(z.literal('')),
    ga4MeasurementId: z.string().optional(),
    gtmContainerId: z.string().optional(),
    metaPixelId: z.string().optional(),
    customScript: z.string().optional(),
    conversionScript: z.string().optional(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    calendarSlotMinutes: z.coerce.number().optional().default(15),
    isActive: z.coerce.boolean().default(true),
  })
  .refine(
    (val) => {
      if (!val.startTime || !val.endTime) return true;
      // HH:mm形式のバリデーション（24:00 は終業などで使用）
      const timeRegex = /^(([0-1][0-9]|2[0-3]):[0-5][0-9]|24:00)$/;
      if (!timeRegex.test(val.startTime) || !timeRegex.test(val.endTime)) return true;
      // 時間の比較
      const startMinutes =
        parseInt(val.startTime.split(':')[0]) * 60 + parseInt(val.startTime.split(':')[1]);
      const endMinutes =
        parseInt(val.endTime.split(':')[0]) * 60 + parseInt(val.endTime.split(':')[1]);
      return startMinutes < endMinutes;
    },
    {
      message: 'スケジュール開始時刻はスケジュール終了時刻より前である必要があります',
      path: ['endTime'],
    },
  );

export type StoreFormData = z.infer<typeof storeSchema>;

/**
 * オーナー以外のユーザー用：店舗コード・有効無効を除いた店舗情報編集スキーマ
 */
export const storeInfoSchema = storeSchema.omit({ code: true, isActive: true });

export type StoreInfoFormData = z.infer<typeof storeInfoSchema>;

export const storeFields: FieldConfig<StoreFormData>[] = [
  {
    name: 'isActive',
    label: 'ステータス',
    type: 'boolean',
    description: '有効/無効を切り替え',
  },
  {
    name: 'code',
    label: '店舗コード',
    type: 'text',
    placeholder: 'ST001',
    colSpan: 6,
    description: '英数字・ハイフンのみ（先頭にハイフン不可）',
  },
  {
    name: 'name',
    label: '店舗名',
    type: 'text',
    placeholder: '店舗名を入力',
    colSpan: 6,
  },
  {
    name: 'postalCode',
    label: '郵便番号',
    type: 'text',
    placeholder: '123-4567',
    halfWidth: true,
  },
  {
    name: 'prefecture',
    label: '都道府県 *',
    type: 'select',
    placeholder: '都道府県を選択',
    options: PREFECTURE_OPTIONS,
    halfWidth: true,
  },
  {
    name: 'address',
    label: '市区町村・番地',
    type: 'text',
    placeholder: '市区町村・番地を入力',
  },
  {
    name: 'phone',
    label: '電話番号',
    type: 'text',
    placeholder: '03-1234-5678',
  },
  {
    name: 'email',
    label: 'メールアドレス',
    type: 'multi-email',
    placeholder: 'store@example.com',
    description: '複数のメールアドレスを登録できます（最大10件）',
  },
  {
    name: 'siteName',
    label: 'サイト名',
    type: 'text',
    placeholder: 'サイト名を入力',
  },
  {
    name: 'logo',
    label: 'ロゴ',
    type: 'image',
    placeholder: 'ロゴ画像をアップロード',
    description: '推奨サイズ: 512 × 512px（正方形）',
    maxImages: 1,
    aspectRatio: 'square',
    shape: 'circle',
  },
  {
    name: 'returnUrl',
    label: '戻り先URL',
    type: 'text',
    placeholder: 'https://example.com/lp',
    description: 'LP/HPなど、予約完了後に案内する戻り先のURLを設定',
  },
  {
    name: 'contactUrl',
    label: 'お問い合わせURL',
    type: 'text',
    placeholder: 'https://example.com/contact',
    description: '入力がある場合、一般画面フッターに「お問い合わせ」リンクが表示されます',
  },
  {
    name: 'mainColor',
    label: 'メインカラー',
    type: 'color',
    placeholder: '#3B82F6',
    description: 'サイトのメインカラーを設定（例: #3B82F6）',
    halfWidth: true,
  },
  {
    name: 'courseListImageUrl',
    label: 'コース一覧画像',
    type: 'image',
    placeholder: '画像をアップロード',
    maxImages: 1,
    aspectRatio: 'auto',
  },
  {
    name: 'courseListDescription',
    label: 'コース一覧説明',
    type: 'richtext',
    placeholder: 'コース一覧ページの説明を入力',
  },
  {
    name: 'imageUrl',
    label: 'スケジュール画像',
    type: 'image',
    placeholder: '画像をアップロード',
    maxImages: 1,
    aspectRatio: 'auto',
  },
  {
    name: 'description',
    label: 'スケジュール用説明',
    type: 'richtext',
    placeholder: '店舗の説明を入力',
  },
  {
    name: 'calendarSlotMinutes',
    label: 'カレンダー表示単位',
    type: 'radio',
    options: [
      { value: 15, label: '15分単位' },
      { value: 30, label: '30分単位' },
      { value: 60, label: '1時間単位' },
    ],
    colSpan: 4,
    description: '一般公開スケジュールの時間表示間隔',
  },
  {
    name: 'startTime',
    label: 'スケジュール開始時刻',
    type: 'time',
    placeholder: '09:00',
    colSpan: 4,
    description: 'HH:mm形式で入力してください（例: 09:00）',
  },
  {
    name: 'endTime',
    label: 'スケジュール終了時刻',
    type: 'time',
    placeholder: '18:00',
    colSpan: 4,
    description: 'HH:mm形式で入力してください（例: 18:00）',
  },
  {
    name: 'ga4MeasurementId',
    label: 'GA4 測定ID',
    type: 'text',
    placeholder: 'G-XXXXXXXXXX',
    description: 'Google Analytics 4 の測定ID',
    colSpan: 4,
  },
  {
    name: 'gtmContainerId',
    label: 'GTM コンテナID',
    type: 'text',
    placeholder: 'GTM-XXXXXXX',
    description: 'Google Tag Manager のコンテナID',
    colSpan: 4,
  },
  {
    name: 'metaPixelId',
    label: 'Meta Pixel ID',
    type: 'text',
    placeholder: '1234567890',
    description: 'Meta (Facebook) Pixel ID',
    colSpan: 4,
  },
  {
    name: 'customScript',
    label: 'カスタムスクリプト（全ページ）',
    type: 'textarea',
    placeholder: '<script>...</script>',
    description: '全公開ページに埋め込むスクリプトタグ',
    halfWidth: true,
  },
  {
    name: 'conversionScript',
    label: 'コンバージョンスクリプト（予約完了ページ）',
    type: 'textarea',
    placeholder: '<script>...</script>',
    description: '予約完了ページのみに埋め込むスクリプト',
    halfWidth: true,
  },
];

/** オーナー以外のユーザー用：店舗コード・有効無効を除いた編集フィールド */
export const storeInfoFields: FieldConfig<StoreInfoFormData>[] = storeFields.filter(
  (f) => f.name !== 'code' && f.name !== 'isActive',
) as unknown as FieldConfig<StoreInfoFormData>[];
