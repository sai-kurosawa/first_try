import { z } from 'zod';
import { FieldConfig } from '@/components/common/MasterEdit';

export const mailTemplateCreateSchema = z.object({
  name: z.string().min(1, 'テンプレート名は必須です'),
  titleTemplate: z.string().min(1, '件名テンプレートは必須です'),
  bodyTemplate: z.string().min(1, '本文テンプレートは必須です'),
  isActive: z.boolean().default(true),
});

export const mailTemplateUpdateSchema = z.object({
  name: z.string().min(1, 'テンプレート名は必須です'),
  titleTemplate: z.string().min(1, '件名テンプレートは必須です'),
  bodyTemplate: z.string().min(1, '本文テンプレートは必須です'),
  isActive: z.boolean().optional(),
});

export type MailTemplateCreateFormData = z.infer<typeof mailTemplateCreateSchema>;
export type MailTemplateUpdateFormData = z.infer<typeof mailTemplateUpdateSchema>;

const VARIABLE_DESCRIPTION = `{{変数名}}で変数を埋め込めます

【顧客情報】
{{customerName}} - 顧客名
{{customerNameKana}} - 顧客名（カナ）
{{customerEmail}} - 顧客メールアドレス
{{customerPhone}} - 顧客電話番号
{{customerGender}} - 性別
{{customerBirthDate}} - 生年月日（例: 1990年01月15日）
{{customerAge}} - 年齢（例: 36歳）
{{referralSource}} - 何を見てお申込されましたか？
{{referralSourceOther}} - 何を見て（その他詳細）
{{purpose}} - 目的・期待する効果
{{purposeOther}} - 目的（その他詳細）

【予約情報】
{{reservationId}} - 予約ID
{{participantCount}} - 参加人数
{{confirmationCode}} - 確認コード
{{confirmationUrl}} - 確認用URL
{{reservationNotes}} - 予約備考
{{isOptIn}} - メール配信同意（受け取る/受け取らない）
{{selectedOptions}} - 追加入力情報

【日時情報】
{{reservationDate}} - 予約日（例: 2024年01月15日(月)）
{{startTime}} - 開始時刻（例: 19:00）
{{endTime}} - 終了時刻（例: 20:00）

【コース情報】
{{courseName}} - コース名
{{requirements}} - 参加条件
{{itemsToBring}} - 持参物
{{courseNotes}} - コース備考

【店舗情報】
{{storeName}} - 店舗名
{{storeAddress}} - 店舗住所
{{storePhone}} - 店舗電話番号

【組織情報】
{{orgName}} - 組織名`;

export const mailTemplateCreateFields: FieldConfig<MailTemplateCreateFormData>[] = [
  {
    name: 'name',
    label: 'テンプレート名',
    type: 'text',
    placeholder: '例) メニュー前日リマインダー',
  },
  {
    name: 'titleTemplate',
    label: '件名テンプレート',
    type: 'text',
    placeholder: '例) 【{{storeName}}】明日のメニューのご案内',
  },
  {
    name: 'bodyTemplate',
    label: '本文テンプレート',
    type: 'textarea',
    placeholder: 'メール本文を入力してください',
    description: VARIABLE_DESCRIPTION,
    rows: 24,
  },
  {
    name: 'isActive',
    label: '有効',
    type: 'boolean',
    description: 'このテンプレートを使用するかどうか',
  },
];

export const mailTemplateUpdateFields: FieldConfig<MailTemplateUpdateFormData>[] = [
  {
    name: 'name',
    label: 'テンプレート名',
    type: 'text',
    placeholder: '例) メニュー前日リマインダー',
  },
  {
    name: 'titleTemplate',
    label: '件名テンプレート',
    type: 'text',
    placeholder: '例) 【{{storeName}}】明日のメニューのご案内',
  },
  {
    name: 'bodyTemplate',
    label: '本文テンプレート',
    type: 'textarea',
    placeholder: 'メール本文を入力してください',
    description: VARIABLE_DESCRIPTION,
    rows: 24,
  },
  {
    name: 'isActive',
    label: '有効',
    type: 'boolean',
    description: 'このテンプレートを使用するかどうか',
  },
];
