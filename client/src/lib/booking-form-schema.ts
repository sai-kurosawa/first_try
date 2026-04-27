import * as z from 'zod';

/**
 * 予約フォームフィールドの型定義
 */
export interface ReservationFormField {
  label: string;
  type: string;
  required?: boolean;
  options?: string;
}

/**
 * コースのフォーム表示設定
 */
export interface BookingFieldSettings {
  showName?: boolean;
  showNameKana?: boolean;
  showGender?: boolean;
  showBirthDate?: boolean;
  showAge?: boolean;
  showPhone?: boolean;
  showNotes?: boolean;
  showReferralSource?: boolean;
  showPurpose?: boolean;
  showParticipantCount?: boolean;
}

/**
 * 動的フィールドのZodスキーマを生成するヘルパー関数
 */
function createDynamicFieldSchema(field: ReservationFormField): z.ZodTypeAny {
  switch (field.type) {
    case 'text':
    case 'tel':
      if (field.required) {
        return z.string().min(1, `${field.label}を入力してください`);
      }
      return z
        .union([z.string(), z.null(), z.undefined(), z.literal('')])
        .transform((val) => (val === null || val === undefined || val === '' ? undefined : val))
        .optional();

    case 'email':
      if (field.required) {
        return z
          .string()
          .min(1, `${field.label}を入力してください`)
          .email('正しいメールアドレスを入力してください');
      }
      return z
        .union([z.string(), z.null(), z.undefined(), z.literal('')])
        .transform((val) => (val === null || val === undefined || val === '' ? undefined : val))
        .refine(
          (val) => {
            if (val === undefined) return true;
            return z.string().email().safeParse(val).success;
          },
          {
            message: '正しいメールアドレスを入力してください',
          },
        )
        .optional();

    case 'number':
      if (field.required) {
        return z.coerce.number().min(0, `${field.label}を入力してください`);
      }
      return z
        .union([z.coerce.number(), z.null(), z.undefined(), z.literal('')])
        .transform((val) =>
          val === null || val === undefined || val === '' ? undefined : Number(val),
        )
        .optional();

    case 'textarea':
      if (field.required) {
        return z.string().min(1, `${field.label}を入力してください`);
      }
      return z
        .union([z.string(), z.null(), z.undefined(), z.literal('')])
        .transform((val) => (val === null || val === undefined || val === '' ? undefined : val))
        .optional();

    case 'select':
    case 'radio':
      if (field.required) {
        return z.string().min(1, `${field.label}を選択してください`);
      }
      return z
        .union([z.string(), z.null(), z.undefined(), z.literal('')])
        .transform((val) => (val === null || val === undefined || val === '' ? undefined : val))
        .optional();

    case 'checkbox':
      // checkboxはoptionsがある場合は配列、ない場合は文字列（「利用する」「利用しない」）として扱う
      if (field.options && field.options.trim() !== '') {
        // optionsが指定されている場合は配列として扱う
        if (field.required) {
          return z
            .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
            .transform((val) =>
              val === null || val === undefined ? [] : Array.isArray(val) ? val : [val],
            )
            .refine((val) => Array.isArray(val) && val.length > 0, {
              message: `${field.label}を選択してください`,
            });
        }
        return z
          .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
          .transform((val) =>
            val === null || val === undefined ? [] : Array.isArray(val) ? val : [val],
          )
          .optional();
      }
      // optionsが指定されていない場合は文字列として扱う
      if (field.required) {
        return z
          .union([z.string(), z.null(), z.undefined(), z.literal('')])
          .transform((val) => (val === null || val === undefined || val === '' ? undefined : val))
          .refine((val) => val !== undefined, {
            message: `${field.label}を選択してください`,
          });
      }
      return z
        .union([z.string(), z.null(), z.undefined(), z.literal('')])
        .transform((val) => (val === null || val === undefined || val === '' ? undefined : val))
        .optional();

    default:
      return z
        .union([z.string(), z.null(), z.undefined(), z.literal('')])
        .transform((val) => (val === null || val === undefined || val === '' ? undefined : val))
        .optional();
  }
}

const JAPANESE_NAME_PATTERN =
  /^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF\u3400-\u4DBF\u3005\s\u3000]+$/;
const JAPANESE_NAME_ERROR = '漢字・ひらがな・カタカナのみ入力できます';
const KANA_PATTERN = /^[\u3040-\u309F\u30A0-\u30FF\s\u3000]+$/;
const KANA_ERROR = 'ひらがな・カタカナのみ入力できます';

/**
 * 予約フォームのZodスキーマを生成
 */
export function createBookingSchema(
  maxParticipants: number = 10,
  reservationFormFields?: ReservationFormField[],
  availableSpots?: number, // 空き人数
  fieldSettings?: BookingFieldSettings,
) {
  // 最大人数は5人と空き人数の小さい方（空き人数が0の場合は1に設定してバリデーションエラーを出す）
  const maxAllowed =
    availableSpots !== undefined
      ? Math.min(5, Math.max(1, availableSpots)) // 空き人数が0の場合は1に設定（バリデーションエラーを出すため）
      : Math.min(5, maxParticipants);

  const showName = fieldSettings?.showName ?? true;
  const showNameKana = fieldSettings?.showNameKana ?? false;
  const showGender = fieldSettings?.showGender ?? false;
  const showBirthDate = fieldSettings?.showBirthDate ?? false;
  const showAge = fieldSettings?.showAge ?? false;
  const showPhone = fieldSettings?.showPhone ?? true;
  const showNotes = fieldSettings?.showNotes ?? true;
  const showReferralSource = fieldSettings?.showReferralSource ?? false;
  const showPurpose = fieldSettings?.showPurpose ?? false;
  const showParticipantCount = fieldSettings?.showParticipantCount ?? true;

  const baseFields: Record<string, z.ZodTypeAny> = {
    customerName: showName
      ? z
          .string()
          .min(1, 'お名前を入力してください')
          .regex(JAPANESE_NAME_PATTERN, JAPANESE_NAME_ERROR)
      : z.string().optional(),
    customerEmail: z.string().email('正しいメールアドレスを入力してください'),
    customerEmailConfirm: z.string().email('正しいメールアドレスを入力してください'),
    customerPhone: showPhone
      ? z.string().min(1, '電話番号を入力してください')
      : z.string().optional(),
    participantCount: showParticipantCount
      ? z
          .number()
          .min(1, '人数は1人以上で入力してください')
          .max(
            maxAllowed,
            availableSpots === 0
              ? '現在満席のため予約できません'
              : `人数は${maxAllowed}人以下で入力してください`,
          )
          .optional()
      : z.number().optional().default(1),
    optIn: z.boolean().optional().default(true),
  };

  if (showNameKana) {
    baseFields.customerNameKana = z
      .string()
      .min(1, 'お名前(カナ)を入力してください')
      .regex(KANA_PATTERN, KANA_ERROR);
  } else {
    baseFields.customerNameKana = z.string().optional();
  }

  if (showGender) {
    baseFields.customerGender = z
      .string({ error: '性別を選択してください' })
      .min(1, '性別を選択してください');
  } else {
    baseFields.customerGender = z.string().optional();
  }

  if (showBirthDate) {
    baseFields.customerBirthYear = z.coerce
      .number({ error: '年を選択してください' })
      .min(1900, '年を選択してください');
    baseFields.customerBirthMonth = z.coerce
      .number({ error: '月を選択してください' })
      .min(1, '月を選択してください')
      .max(12, '月を選択してください');
    baseFields.customerBirthDay = z.coerce
      .number({ error: '日を選択してください' })
      .min(1, '日を選択してください')
      .max(31, '日を選択してください');
  } else {
    baseFields.customerBirthYear = z.coerce.number().optional();
    baseFields.customerBirthMonth = z.coerce.number().optional();
    baseFields.customerBirthDay = z.coerce.number().optional();
  }

  if (showAge) {
    baseFields.customerAge = z.coerce
      .number({ error: '年齢を入力してください' })
      .int('年齢は整数で入力してください')
      .min(0, '年齢は0以上で入力してください')
      .max(120, '年齢は120以下で入力してください');
  } else {
    baseFields.customerAge = z.coerce.number().optional();
  }

  if (showNotes) {
    baseFields.notes = z.string().optional();
  } else {
    baseFields.notes = z.string().optional();
  }

  if (showReferralSource) {
    baseFields.referralSource = z
      .string({ error: '「何を見てお申込されましたか？」を選択してください' })
      .min(1, '「何を見てお申込されましたか？」を選択してください');
    baseFields.referralSourceOther = z.string().optional();
  } else {
    baseFields.referralSource = z.string().optional();
    baseFields.referralSourceOther = z.string().optional();
  }

  if (showPurpose) {
    baseFields.purpose = z
      .string({ error: '「目的・期待する効果」を選択してください' })
      .min(1, '「目的・期待する効果」を選択してください');
    baseFields.purposeOther = z.string().optional();
  } else {
    baseFields.purpose = z.string().optional();
    baseFields.purposeOther = z.string().optional();
  }

  let schema = z.object(baseFields);

  // 生年月日の妥当性チェック（存在しない日付・未来日）
  const birthDateRefine = (data: Record<string, unknown>) => {
    if (!showBirthDate) return true;
    const year = data.customerBirthYear as number | undefined;
    const month = data.customerBirthMonth as number | undefined;
    const day = data.customerBirthDay as number | undefined;
    // istanbul ignore next -- 防御的ガード: superRefineはフィールドバリデーション通過後に実行されるため到達不可
    if (!year || !month || !day) return true;
    // 月の最大日数を取得（new Date(year, month, 0)で前月末日=当月最大日数）
    const maxDay = new Date(year, month, 0).getDate();
    if (day > maxDay) return false;
    // 未来日チェック
    const inputDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (inputDate > today) return false;
    return true;
  };

  // 全てのクロスフィールドバリデーションを1つのsuperRefineで実行
  const crossFieldValidation = (data: Record<string, unknown>, ctx: z.RefinementCtx) => {
    // メールアドレス確認の一致チェック
    if (data.customerEmail !== data.customerEmailConfirm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'メールアドレスが一致しません',
        path: ['customerEmailConfirm'],
      });
    }
    // 生年月日の妥当性チェック
    if (!birthDateRefine(data)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '正しい生年月日を入力してください',
        path: ['customerBirthDay'],
      });
    }
    // 「何を見て」で「その他」選択時のフリーテキスト必須
    if (showReferralSource && data.referralSource === 'その他') {
      const other = data.referralSourceOther;
      if (typeof other !== 'string' || other.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'その他の内容を入力してください',
          path: ['referralSourceOther'],
        });
      }
    }
    // 「目的」で「その他」選択時のフリーテキスト必須
    if (showPurpose && data.purpose === 'その他') {
      const other = data.purposeOther;
      if (typeof other !== 'string' || other.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'その他の内容を入力してください',
          path: ['purposeOther'],
        });
      }
    }
  };

  // reservationFormFieldsがある場合、動的にフィールドを追加
  if (reservationFormFields && reservationFormFields.length > 0) {
    const dynamicFields: Record<string, z.ZodTypeAny> = {};
    reservationFormFields.forEach((field, index) => {
      const fieldKey = `customField_${index}`;
      dynamicFields[fieldKey] = createDynamicFieldSchema(field);
    });

    const extendedSchema = z.object({ ...baseFields, ...dynamicFields });
    return extendedSchema.superRefine(crossFieldValidation);
  }

  return schema.superRefine(crossFieldValidation);
}

export type BookingFormValues = z.infer<ReturnType<typeof createBookingSchema>>;

/**
 * 動的フィールドの値をselectedOptionsに変換
 */
export function convertFormDataToSelectedOptions(
  formData: BookingFormValues,
  reservationFormFields?: ReservationFormField[],
): Record<string, unknown> {
  const selectedOptions: Record<string, unknown> = {};

  if (!reservationFormFields) return selectedOptions;

  reservationFormFields.forEach((field, index) => {
    const fieldKey = `customField_${index}`;
    const value = (formData as Record<string, unknown>)[fieldKey];

    if (value !== undefined && value !== null && value !== '') {
      if (field.type === 'checkbox') {
        if (field.options && field.options.trim() !== '') {
          // optionsが指定されている場合は配列として扱う
          selectedOptions[field.label] = Array.isArray(value) ? value : [value];
        } else {
          // optionsが指定されていない場合は文字列の"true"/"false"をbooleanに変換
          selectedOptions[field.label] = value === 'true' || value === true;
        }
      } else {
        selectedOptions[field.label] = value;
      }
    }
  });

  return selectedOptions;
}

/**
 * 動的フィールドの表示値を取得
 */
export function getFieldDisplayValue(field: ReservationFormField, value: unknown): string {
  if (field.type === 'checkbox') {
    if (field.options && field.options.trim() !== '') {
      // optionsが指定されている場合は配列として扱う
      const arrayValue = Array.isArray(value) ? value : value ? [value] : [];
      return arrayValue.length > 0 ? arrayValue.join(', ') : '-';
    }
    // optionsが指定されていない場合は「利用する」「利用しない」の2択
    const boolValue = value === 'true' || value === true;
    return boolValue ? '利用する' : '利用しない';
  }

  if (value !== undefined && value !== null && value !== '') {
    return String(value);
  }
  return '-';
}
