'use client';

import { UseFormRegister, UseFormWatch, UseFormSetValue, FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ReservationFormField, BookingFormValues } from '@/lib/booking-form-schema';

interface DynamicFormFieldProps {
  field: ReservationFormField;
  index: number;
  register: UseFormRegister<BookingFormValues>;
  watch: UseFormWatch<BookingFormValues>;
  setValue: UseFormSetValue<BookingFormValues>;
  errors: FieldErrors<BookingFormValues>;
}

/**
 * 動的フォームフィールドコンポーネント
 * reservationFormFieldsの各フィールドをレンダリングする
 */
export function DynamicFormField({
  field,
  index,
  register,
  watch,
  setValue,
  errors,
}: DynamicFormFieldProps) {
  const fieldKey = `customField_${index}`;
  const fieldError = (errors as Record<string, { message?: string }>)[fieldKey];
  const options = field.options ? field.options.split(',').map((opt) => opt.trim()) : [];

  const setValueAs = (val: unknown) => (val === null || val === undefined ? '' : val);

  return (
    <div className="space-y-2">
      <Label htmlFor={fieldKey}>
        {field.label}{' '}
        {field.required && (
          <Badge
            variant="destructive"
            className="ml-1 text-[10px] px-1 py-0 h-4 shadow-none bg-transparent text-red-500 hover:bg-transparent font-normal border-0"
          >
            必須
          </Badge>
        )}
      </Label>

      {field.type === 'textarea' && (
        <Textarea
          id={fieldKey}
          placeholder={field.label}
          {...register(fieldKey, { setValueAs })}
          className={fieldError ? 'border-red-500' : ''}
        />
      )}

      {field.type === 'select' && (
        <Select
          id={fieldKey}
          {...register(fieldKey, { setValueAs })}
          className={fieldError ? 'border-red-500' : ''}
        >
          <option value="">選択してください</option>
          {options.map((opt, optIndex) => (
            <option key={optIndex} value={opt}>
              {opt}
            </option>
          ))}
        </Select>
      )}

      {field.type === 'radio' && (
        <div className="space-y-2">
          {options.map((opt, optIndex) => (
            <label key={optIndex} className="flex items-center space-x-2">
              <input
                type="radio"
                value={opt}
                {...register(fieldKey, { setValueAs })}
                className="text-black"
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )}

      {field.type === 'checkbox' && (
        <CheckboxField
          fieldKey={fieldKey}
          options={options}
          watch={watch}
          setValue={setValue}
          register={register}
        />
      )}

      {!['textarea', 'select', 'radio', 'checkbox'].includes(field.type) && (
        <Input
          id={fieldKey}
          type={field.type}
          placeholder={field.label}
          {...register(fieldKey, { setValueAs })}
          className={fieldError ? 'border-red-500' : ''}
          onWheel={
            field.type === 'number'
              ? (e) => {
                  (e.target as HTMLInputElement).blur();
                }
              : undefined
          }
        />
      )}

      {fieldError && <p className="text-red-500 text-sm">※{fieldError.message}</p>}
    </div>
  );
}

/**
 * チェックボックスフィールドのサブコンポーネント
 */
interface CheckboxFieldProps {
  fieldKey: string;
  options: string[];
  watch: UseFormWatch<BookingFormValues>;
  setValue: UseFormSetValue<BookingFormValues>;
  register: UseFormRegister<BookingFormValues>;
}

function CheckboxField({ fieldKey, options, watch, setValue, register }: CheckboxFieldProps) {
  const setValueAs = (val: unknown) => (val === null || val === undefined ? '' : val);

  if (options.length > 0) {
    // optionsが指定されている場合は、複数選択可能なチェックボックスとして表示
    return (
      <div className="space-y-2">
        {options.map((opt, optIndex) => {
          const checkboxValue = opt;
          const currentValue = (watch(fieldKey) as string[]) || [];
          return (
            <div key={optIndex} className="flex items-center space-x-2">
              <Checkbox
                id={`${fieldKey}-${optIndex}`}
                checked={Array.isArray(currentValue) && currentValue.includes(checkboxValue)}
                onCheckedChange={(checked) => {
                  const newValue = checked
                    ? [...currentValue.filter((v) => v !== checkboxValue), checkboxValue]
                    : currentValue.filter((v) => v !== checkboxValue);
                  setValue(fieldKey, newValue, { shouldValidate: true });
                }}
              />
              <Label
                htmlFor={`${fieldKey}-${optIndex}`}
                className="text-sm font-normal cursor-pointer"
              >
                {opt}
              </Label>
            </div>
          );
        })}
      </div>
    );
  }

  // optionsが指定されていない場合は、「利用する」「利用しない」の2択radioとして表示
  return (
    <div className="space-y-2">
      <label className="flex items-center space-x-2">
        <input
          type="radio"
          value="true"
          {...register(fieldKey, { setValueAs })}
          className="text-black"
        />
        <span>利用する</span>
      </label>
      <label className="flex items-center space-x-2">
        <input
          type="radio"
          value="false"
          {...register(fieldKey, { setValueAs })}
          className="text-black"
        />
        <span>利用しない</span>
      </label>
    </div>
  );
}
