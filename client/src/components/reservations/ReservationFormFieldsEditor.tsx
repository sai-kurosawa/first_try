'use client';

import { useEffect } from 'react';
import { ControllerRenderProps, UseFormReturn } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ReservationFormFieldDto } from '@/api/model';

interface ReservationFormFieldsEditorProps {
  field: ControllerRenderProps<any, any>;
  form: UseFormReturn<any>;
  reservationFormFields: ReservationFormFieldDto[];
  selectedOptions?: Record<string, unknown>;
}

/**
 * 予約フォームフィールドエディター
 * courseのreservationFormFieldsを元にフォームを生成
 */
export function ReservationFormFieldsEditor({
  field,
  form,
  reservationFormFields,
  selectedOptions = {},
}: ReservationFormFieldsEditorProps) {
  // 初期値を設定（defaultValuesで設定されていない場合のフォールバック）
  useEffect(() => {
    if (reservationFormFields && selectedOptions) {
      reservationFormFields.forEach((formField, index) => {
        const fieldKey = `customField_${index}`;
        const currentValue = form.watch(fieldKey);
        // 既に値が設定されている場合はスキップ
        if (currentValue !== undefined && currentValue !== null && currentValue !== '') {
          return;
        }
        // まずcustomField_形式で探す
        let value = selectedOptions[fieldKey];
        // 次にlabelをキーにして探す
        if (value === undefined && selectedOptions[formField.label] !== undefined) {
          value = selectedOptions[formField.label];
        }
        // 値が存在する場合はフォームに設定
        if (value !== undefined && value !== null) {
          form.setValue(fieldKey, value, { shouldValidate: false });
        }
      });
    }
  }, [reservationFormFields, selectedOptions, form]);

  // selectedOptionsを更新する関数
  const updateSelectedOptions = () => {
    const newSelectedOptions: Record<string, unknown> = {};
    reservationFormFields.forEach((formField, index) => {
      const fieldKey = `customField_${index}`;
      const value = form.watch(fieldKey);
      if (value !== undefined && value !== null && value !== '') {
        newSelectedOptions[fieldKey] = value;
      }
    });
    field.onChange(JSON.stringify(newSelectedOptions, null, 2));
  };

  if (!reservationFormFields || reservationFormFields.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        このメニューには追加の入力項目が設定されていません
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reservationFormFields.map((formField, index) => {
        const fieldKey = `customField_${index}`;
        const currentValue = form.watch(fieldKey);
        const fieldError = form.formState.errors[fieldKey];

        return (
          <div key={index} className="space-y-2">
            <Label htmlFor={fieldKey}>
              {formField.label}{' '}
              {formField.required && (
                <Badge
                  variant="destructive"
                  className="ml-1 text-[10px] px-1 py-0 h-4 shadow-none bg-transparent text-red-500 hover:bg-transparent font-normal border-0"
                >
                  必須
                </Badge>
              )}
            </Label>

            {formField.type === 'textarea' && (
              <Textarea
                id={fieldKey}
                placeholder={formField.label}
                value={currentValue || ''}
                onChange={(e) => {
                  form.setValue(fieldKey, e.target.value, { shouldValidate: true });
                  updateSelectedOptions();
                }}
                className={fieldError ? 'border-red-500' : ''}
              />
            )}

            {formField.type === 'select' && (
              <select
                id={fieldKey}
                value={currentValue || ''}
                onChange={(e) => {
                  form.setValue(fieldKey, e.target.value, { shouldValidate: true });
                  updateSelectedOptions();
                }}
                className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  fieldError ? 'border-red-500' : ''
                }`}
              >
                <option value="">選択してください</option>
                {formField.options
                  ?.split(',')
                  .map((opt) => opt.trim())
                  .map((opt, optIndex) => (
                    <option key={optIndex} value={opt}>
                      {opt}
                    </option>
                  ))}
              </select>
            )}

            {formField.type === 'radio' && (
              <div className="space-y-2">
                {formField.options
                  ?.split(',')
                  .map((opt) => opt.trim())
                  .map((opt, optIndex) => (
                    <label key={optIndex} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name={fieldKey}
                        value={opt}
                        checked={currentValue === opt}
                        onChange={(e) => {
                          form.setValue(fieldKey, e.target.value, { shouldValidate: true });
                          updateSelectedOptions();
                        }}
                        className="text-black"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
              </div>
            )}

            {formField.type === 'checkbox' && (
              <CheckboxField
                fieldKey={fieldKey}
                formField={formField}
                form={form}
                currentValue={currentValue}
                updateSelectedOptions={updateSelectedOptions}
              />
            )}

            {!['textarea', 'select', 'radio', 'checkbox'].includes(formField.type) && (
              <Input
                id={fieldKey}
                type={formField.type}
                placeholder={formField.label}
                value={currentValue || ''}
                onChange={(e) => {
                  form.setValue(fieldKey, e.target.value, { shouldValidate: true });
                  updateSelectedOptions();
                }}
                className={fieldError ? 'border-red-500' : ''}
                onWheel={
                  formField.type === 'number'
                    ? (e) => {
                        (e.target as HTMLInputElement).blur();
                      }
                    : undefined
                }
              />
            )}

            {fieldError && (
              <p className="text-red-500 text-sm">
                ※{(fieldError as { message?: string })?.message || '入力エラー'}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * チェックボックスフィールドのサブコンポーネント
 */
interface CheckboxFieldProps {
  fieldKey: string;
  formField: ReservationFormFieldDto;
  form: UseFormReturn<any>;
  currentValue: unknown;
  updateSelectedOptions: () => void;
}

function CheckboxField({
  fieldKey,
  formField,
  form,
  currentValue,
  updateSelectedOptions,
}: CheckboxFieldProps) {
  const options = formField.options?.split(',').map((opt) => opt.trim()) || [];

  if (options.length > 0) {
    // optionsが指定されている場合は、複数選択可能なチェックボックスとして表示
    const currentArray = (Array.isArray(currentValue) ? currentValue : []) as string[];
    return (
      <div className="space-y-2">
        {options.map((opt, optIndex) => (
          <div key={optIndex} className="flex items-center space-x-2">
            <Checkbox
              id={`${fieldKey}-${optIndex}`}
              checked={currentArray.includes(opt)}
              onCheckedChange={(checked) => {
                const newValue = checked
                  ? [...currentArray.filter((v) => v !== opt), opt]
                  : currentArray.filter((v) => v !== opt);
                form.setValue(fieldKey, newValue, { shouldValidate: true });
                updateSelectedOptions();
              }}
            />
            <Label
              htmlFor={`${fieldKey}-${optIndex}`}
              className="text-sm font-normal cursor-pointer"
            >
              {opt}
            </Label>
          </div>
        ))}
      </div>
    );
  }

  // optionsが指定されていない場合は、「利用する」「利用しない」の2択radioとして表示
  return (
    <div className="space-y-2">
      <label className="flex items-center space-x-2">
        <input
          type="radio"
          name={fieldKey}
          value="true"
          checked={currentValue === 'true' || currentValue === true}
          onChange={(e) => {
            form.setValue(fieldKey, e.target.value, { shouldValidate: true });
            updateSelectedOptions();
          }}
          className="text-black"
        />
        <span>利用する</span>
      </label>
      <label className="flex items-center space-x-2">
        <input
          type="radio"
          name={fieldKey}
          value="false"
          checked={currentValue === 'false' || currentValue === false}
          onChange={(e) => {
            form.setValue(fieldKey, e.target.value, { shouldValidate: true });
            updateSelectedOptions();
          }}
          className="text-black"
        />
        <span>利用しない</span>
      </label>
    </div>
  );
}
