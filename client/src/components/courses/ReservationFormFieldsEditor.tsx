'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/common/Select';
import { Switch } from '@/components/common/Switch';
import { Trash2, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

type FieldError = { message?: string; type?: string };
type FormFieldErrors = Record<string, FieldError | undefined>;

export interface ReservationFormField {
  label: string;
  type: 'text' | 'email' | 'tel' | 'number' | 'textarea' | 'select' | 'checkbox' | 'radio';
  required: boolean;
  options?: string; // カンマ区切りの文字列
}

interface ReservationFormFieldsEditorProps {
  value: ReservationFormField[];
  onChange: (value: ReservationFormField[]) => void;
  disabled?: boolean;
  errors?: (FormFieldErrors | undefined)[];
}

const fieldTypeOptions = [
  { value: 'text', label: 'テキスト' },
  { value: 'email', label: 'メールアドレス' },
  { value: 'tel', label: '電話番号' },
  { value: 'number', label: '数値' },
  { value: 'textarea', label: 'テキストエリア' },
  { value: 'select', label: 'セレクト' },
  { value: 'checkbox', label: 'チェックボックス' },
  { value: 'radio', label: 'ラジオボタン' },
];

export function ReservationFormFieldsEditor({
  value,
  onChange,
  disabled = false,
  errors,
}: ReservationFormFieldsEditorProps) {
  const [fields, setFields] = useState<ReservationFormField[]>(value || []);

  // valueが変更されたときに内部状態を更新
  useEffect(() => {
    setFields(value || []);
  }, [value]);

  const handleAddField = () => {
    const newField: ReservationFormField = {
      label: '',
      type: 'text',
      required: false,
    };
    const newFields = [...fields, newField];
    setFields(newFields);
    onChange(newFields);
  };

  const handleRemoveField = (index: number) => {
    const newFields = fields.filter((_, i) => i !== index);
    setFields(newFields);
    onChange(newFields);
  };

  const handleFieldChange = (index: number, field: Partial<ReservationFormField>) => {
    const newFields = fields.map((f, i) => (i === index ? { ...f, ...field } : f));
    setFields(newFields);
    onChange(newFields);
  };

  const needsOptions = (type: string) => {
    return type === 'select' || type === 'checkbox' || type === 'radio';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={handleAddField}
          disabled={disabled}
          className="flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          追加
        </Button>
      </div>

      {fields.length === 0 && (
        <div className="text-sm text-gray-500 dark:text-gray-400 py-4 text-center border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
          入力項目がありません。追加ボタンで項目を追加してください。
        </div>
      )}

      {fields.map((field, index) => {
        const itemErrors = errors?.[index];
        const labelError = itemErrors?.label;

        return (
          <div
            key={index}
            className={cn(
              'p-3 border rounded-lg bg-[#fff] dark:bg-gray-800/50',
              labelError
                ? 'border-red-300 dark:border-red-700'
                : 'border-gray-200 dark:border-gray-700',
            )}
          >
            <div className="flex items-center gap-3">
              {/* 必須 */}
              <div className="flex items-center gap-1.5 shrink-0">
                <Switch
                  checked={field.required}
                  onCheckedChange={(checked) => handleFieldChange(index, { required: checked })}
                  disabled={disabled}
                />
                <label className="text-sm text-gray-700 dark:text-gray-300">必須</label>
              </div>

              {/* ラベル */}
              <div className="w-48 shrink-0">
                <Input
                  value={field.label}
                  onChange={(e) => handleFieldChange(index, { label: e.target.value })}
                  placeholder="ラベル"
                  disabled={disabled}
                  className={cn(
                    labelError &&
                      'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500',
                  )}
                />
              </div>

              {/* タイプ */}
              <div className="w-36 shrink-0">
                <Select
                  value={field.type}
                  onValueChange={(value) =>
                    handleFieldChange(index, {
                      type: value as ReservationFormField['type'],
                      options: needsOptions(value) ? field.options : undefined,
                    })
                  }
                  disabled={disabled}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* オプション */}
              <div className="flex-1 min-w-0">
                <Input
                  value={field.options || ''}
                  onChange={(e) => handleFieldChange(index, { options: e.target.value })}
                  placeholder={needsOptions(field.type) ? '選択肢（カンマ区切り）' : ''}
                  disabled={disabled || !needsOptions(field.type)}
                />
              </div>

              {/* 削除ボタン */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveField(index)}
                disabled={disabled}
                className="h-8 w-8 p-0 shrink-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            {labelError?.message && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{labelError.message}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
