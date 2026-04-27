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
import { Trash2, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

type FieldError = { message?: string; type?: string };
type ReminderFieldErrors = Record<string, FieldError | undefined>;

export interface ReminderMailTemplate {
  mailTemplateId: string;
  hoursBefore: number | '';
}

interface ReminderMailTemplatesEditorProps {
  value: ReminderMailTemplate[];
  onChange: (value: ReminderMailTemplate[]) => void;
  availableTemplates: Array<{ id: string; name: string; hoursBefore: number }>;
  disabled?: boolean;
  errors?: (ReminderFieldErrors | undefined)[];
}

export function ReminderMailTemplatesEditor({
  value,
  onChange,
  availableTemplates,
  disabled = false,
  errors,
}: ReminderMailTemplatesEditorProps) {
  const [selectedTemplates, setSelectedTemplates] = useState<ReminderMailTemplate[]>(value || []);

  // valueが変更されたときに内部状態を更新
  useEffect(() => {
    setSelectedTemplates(value || []);
  }, [value]);

  const handleAdd = () => {
    const newTemplates = [...selectedTemplates, { mailTemplateId: '', hoursBefore: 0 }];
    setSelectedTemplates(newTemplates);
    onChange(newTemplates);
  };

  const handleRemove = (index: number) => {
    const newTemplates = selectedTemplates.filter((_, i) => i !== index);
    setSelectedTemplates(newTemplates);
    onChange(newTemplates);
  };

  const handleChangeTemplate = (index: number, templateId: string) => {
    const template = availableTemplates.find((t) => t.id === templateId);
    if (!template) return;

    const newTemplates = [...selectedTemplates];
    newTemplates[index] = {
      mailTemplateId: templateId,
      hoursBefore: template.hoursBefore,
    };
    setSelectedTemplates(newTemplates);
    onChange(newTemplates);
  };

  const handleChangeHoursBefore = (index: number, hoursBefore: number | '') => {
    const newTemplates = [...selectedTemplates];
    newTemplates[index] = {
      ...newTemplates[index],
      hoursBefore,
    };
    setSelectedTemplates(newTemplates);
    onChange(newTemplates);
  };

  // すべてのテンプレートを取得（同じテンプレートを複数回選択可能）
  const getAvailableOptions = () => {
    return availableTemplates;
  };

  return (
    <div className="space-y-2">
      {selectedTemplates.map((template, index) => {
        const availableOptions = getAvailableOptions();
        const selectedTemplateData = availableTemplates.find(
          (t) => t.id === template.mailTemplateId,
        );
        const itemErrors = errors?.[index];
        const mailTemplateIdError = itemErrors?.mailTemplateId;
        const hoursBeforeError = itemErrors?.hoursBefore;
        const hasItemError = !!(mailTemplateIdError || hoursBeforeError);

        return (
          <div key={index} className="space-y-1">
            <div
              className={cn(
                'flex items-center gap-3 p-2 border rounded-lg bg-[#fff] dark:bg-gray-800/50',
                hasItemError && 'border-red-300 dark:border-red-700',
              )}
            >
              <div className="flex-1 min-w-0">
                <Select
                  value={template.mailTemplateId}
                  onValueChange={(value) => handleChangeTemplate(index, value)}
                  disabled={disabled}
                >
                  <SelectTrigger
                    className={cn(
                      'w-full',
                      mailTemplateIdError &&
                        'border-red-500 focus:ring-red-500 focus-visible:ring-red-500',
                    )}
                  >
                    <SelectValue placeholder="メールテンプレートを選択" />
                  </SelectTrigger>
                  <SelectContent>
                    {(() => {
                      // 現在選択されているテンプレートをavailableOptionsから除外
                      const filteredOptions = selectedTemplateData
                        ? availableOptions.filter((t) => t.id !== selectedTemplateData.id)
                        : availableOptions;
                      const allOptions = selectedTemplateData
                        ? [selectedTemplateData, ...filteredOptions]
                        : filteredOptions;

                      if (allOptions.length === 0) {
                        return (
                          <div className="px-2 py-1.5 text-sm text-gray-500">
                            選択可能なテンプレートがありません
                          </div>
                        );
                      }

                      return allOptions.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name}
                        </SelectItem>
                      ));
                    })()}
                  </SelectContent>
                </Select>
              </div>
              {template.mailTemplateId && (
                <div className="flex items-center gap-2 shrink-0">
                  <Input
                    type="number"
                    min={0}
                    value={template.hoursBefore}
                    onChange={(e) => {
                      if (e.target.value === '') {
                        handleChangeHoursBefore(index, '');
                        return;
                      }
                      handleChangeHoursBefore(index, parseInt(e.target.value) || 0);
                    }}
                    disabled={disabled}
                    className={cn(
                      'w-20',
                      hoursBeforeError &&
                        'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500',
                    )}
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    時間前
                  </span>
                </div>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemove(index)}
                disabled={disabled}
                className="h-8 w-8 p-0 shrink-0 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            {mailTemplateIdError?.message && (
              <p className="text-sm text-red-600 dark:text-red-400 px-2">
                {mailTemplateIdError.message}
              </p>
            )}
            {hoursBeforeError?.message && (
              <p className="text-sm text-red-600 dark:text-red-400 px-2">
                {hoursBeforeError.message}
              </p>
            )}
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAdd}
        disabled={disabled}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        リマインダーメールテンプレートを追加
      </Button>
      {selectedTemplates.length === 0 && (
        <p className="text-sm text-gray-500">リマインダーメールテンプレートが設定されていません</p>
      )}
    </div>
  );
}
