'use client';

import { useState, useEffect } from 'react';
import {
  ClipboardList,
  Folder,
  BookOpen,
  Calendar,
  Mail,
  Users,
  Store,
  LucideIcon,
  ArrowLeft,
  Copy,
} from 'lucide-react';
import {
  useForm,
  UseFormReturn,
  FieldValues,
  Path,
  ControllerRenderProps,
  DefaultValues,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ZodType } from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/common/DatePicker';
import { Switch } from '@/components/common/Switch';
import { Checkbox } from '@/components/ui/checkbox';
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/common/Select';
import { RadioGroup, RadioGroupItem } from '@/components/common/Radio';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/common/Form';
import { cn } from '@/lib/utils';
import { ImageUpload } from './ImageUpload';
import { RichTextEditor } from './RichTextEditor';
import { extractErrorMessage } from '@/lib/error-utils';
import { TimeInput } from './TimeInput';
import { DateTimeInput } from './DateTimeInput';
import { MultiEmailInput } from './MultiEmailInput';

export interface FieldOption {
  value: string | number;
  label: string;
}

export interface FieldConfig<TFormData extends FieldValues> {
  name: Path<TFormData>;
  label: string;
  type?:
    | 'text'
    | 'password'
    | 'email'
    | 'number'
    | 'textarea'
    | 'date'
    | 'datepicker'
    | 'datetime'
    | 'boolean'
    | 'select'
    | 'radio'
    | 'checkbox'
    | 'checkboxes'
    | 'image'
    | 'time'
    | 'color'
    | 'multi-email'
    | 'richtext';
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  rows?: number; // For textarea
  step?: number; // For number input (e.g. 1 for integer only)
  options?: FieldOption[]; // For select, radio, and checkbox
  render?: (params: {
    field: ControllerRenderProps<TFormData, Path<TFormData>>;
    fieldState?: { error?: { message?: string } };
    form?: UseFormReturn<TFormData, any, TFormData>;
  }) => React.ReactNode;
  // imageタイプ用の追加プロパティ
  organizationCode?: string;
  maxImages?: number;
  category?: 'courses' | 'stores' | 'organizations';
  aspectRatio?: 'square' | '16/9' | 'auto';
  shape?: 'rounded' | 'circle';
  /** @deprecated colSpan を使用してください */
  halfWidth?: boolean;
  /** フィールドの幅。12列グリッド上のスパン数（デフォルト: 12 = 全幅） */
  colSpan?: 12 | 6 | 4 | 3;
  /** trueにすると強制的に行頭から開始（改行） */
  newRow?: boolean;
  /** フィールドを囲むラッパーに付与するクラス（セクションのグルーピング・背景用） */
  wrapperClassName?: string;
  /** ラベルに付与するクラス（セクションタイトルの強調用） */
  labelClassName?: string;
  /** 連続するフィールドをグループ化する設定。同じidを持つ連続フィールドが1つのセクションにまとめられる */
  group?: {
    id: string;
    /** グループの見出し（最初のフィールドにのみ設定） */
    label?: string;
    /** グループの説明（最初のフィールドにのみ設定） */
    description?: string;
    /** グループラッパーのクラス名（最初のフィールドにのみ設定） */
    wrapperClassName?: string;
    /** グループラベルのクラス名（最初のフィールドにのみ設定） */
    labelClassName?: string;
  };
}

/** フィールドのcolSpanクラスを解決する（halfWidth後方互換・レスポンシブ対応） */
function resolveColSpan<T extends FieldValues>(fieldConfig: FieldConfig<T>): string {
  const span = fieldConfig.colSpan ?? (fieldConfig.halfWidth ? 6 : 12);
  // モバイル: 全幅、sm: 1/2まで、md以上: 指定通り
  const classMap: Record<number, string> = {
    12: 'col-span-12',
    6: 'col-span-12 sm:col-span-6',
    4: 'col-span-12 sm:col-span-6 md:col-span-4',
    3: 'col-span-12 sm:col-span-6 md:col-span-3',
  };
  const colSpanClass = classMap[span] ?? 'col-span-12';
  return fieldConfig.newRow ? `${colSpanClass} md:col-start-1` : colSpanClass;
}

export interface DisplayConfig<T> {
  label: string;
  render: (data: T) => React.ReactNode;
  className?: string;
}

// resourceNameからアイコンを取得する関数
const getIconByResourceName = (resourceName?: string): LucideIcon | undefined => {
  if (!resourceName) return undefined;
  const iconMap: Record<string, LucideIcon> = {
    reservations: ClipboardList,
    categories: Folder,
    courses: BookOpen,
    schedules: Calendar,
    sessions: ClipboardList,
    'email-templates': Mail,
    employees: Users,
    stores: Store,
  };
  return iconMap[resourceName];
};

interface MasterEditProps<T extends Record<string, any>, TFormData extends FieldValues> {
  title?: string;
  description?: string;
  itemName?: string;
  resourceName?: string;
  itemNameColumn?: keyof T;
  data?: T;
  schema: ZodType<TFormData>;
  onSubmit: (data: TFormData) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel?: () => void;
  backUrl?: string;
  showBackButton?: boolean; // 戻るボタンの表示/非表示（デフォルト: true）
  duplicateUrl?: string; // 複製ボタンを押したときの遷移先URL
  showDuplicateButton?: boolean; // 複製ボタンの表示/非表示（デフォルト: false）
  headerActions?: (props: { data?: T; isPending?: boolean }) => React.ReactNode; // ヘッダー右側に表示するカスタムコンテンツ
  afterFields?: (props: { getValues: () => TFormData }) => React.ReactNode; // フォームフィールドの後に表示するカスタムコンテンツ
  isLoading?: boolean;
  isPending?: boolean; // Mutationのpending状態など
  error?: Error | null;
  fields: FieldConfig<TFormData>[];
  defaultValues?: DefaultValues<TFormData>;
}

// フィールドレンダリング関数を抽出
function renderFormField<TFormData extends FieldValues>(
  fieldConfig: FieldConfig<TFormData>,
  form: any,
  organizationCode: string,
  isPending?: boolean,
  defaultValues?: DefaultValues<TFormData>,
) {
  return (
    <FormField
      key={fieldConfig.name}
      control={form.control}
      name={fieldConfig.name}
      render={({ field, fieldState }) => {
        const hasError = !!fieldState.error;
        const errorClassName = hasError
          ? 'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500'
          : '';
        // renderがnullを返す場合は非表示（ただしFormFieldは存在するためフォームの値は設定される）
        if (fieldConfig.render) {
          const rendered = fieldConfig.render({
            field: field as any,
            fieldState,
            form: form as unknown as UseFormReturn<TFormData, any, TFormData>,
          });
          if (rendered === null) {
            // 非表示フィールドでもフォームの値は設定されるように、hidden inputを返す
            return <input type="hidden" {...field} />;
          }
        }

        return (
          <FormItem>
            <FormLabel
              className={cn(
                'text-sm font-medium',
                hasError ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300',
                fieldConfig.labelClassName,
              )}
            >
              {fieldConfig.label}
            </FormLabel>
            <FormControl>
              {fieldConfig.type === 'checkboxes' ? (
                <div className="mt-1 flex flex-wrap gap-3">
                  {fieldConfig.options && fieldConfig.options.length > 0 ? (
                    fieldConfig.options.map((option) => {
                      const currentValue = (field.value as (string | number)[]) || [];
                      const isChecked = currentValue.includes(option.value);
                      return (
                        <label
                          key={option.value.toString()}
                          className="flex items-center gap-2 text-sm cursor-pointer"
                        >
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={(checked) => {
                              const newValue = checked
                                ? [...currentValue, option.value]
                                : currentValue.filter((v) => v !== option.value);
                              field.onChange(newValue);
                            }}
                            disabled={fieldConfig.disabled || isPending}
                          />
                          {option.label}
                        </label>
                      );
                    })
                  ) : (
                    <span className="text-sm text-gray-500">選択肢がありません</span>
                  )}
                </div>
              ) : fieldConfig.render ? (
                fieldConfig.render({
                  field: field as any,
                  fieldState,
                  form: form as unknown as UseFormReturn<TFormData, any, TFormData>,
                })
              ) : fieldConfig.type === 'image' ? (
                <ImageUpload
                  value={field.value as string | undefined}
                  onChange={field.onChange}
                  organizationCode={fieldConfig.organizationCode || organizationCode}
                  disabled={fieldConfig.disabled || isPending}
                  maxImages={fieldConfig.maxImages}
                  category={fieldConfig.category}
                  aspectRatio={fieldConfig.aspectRatio}
                  shape={fieldConfig.shape}
                />
              ) : fieldConfig.type === 'richtext' ? (
                <RichTextEditor
                  value={(field.value as string) || ''}
                  onChange={field.onChange}
                  placeholder={fieldConfig.placeholder}
                  disabled={fieldConfig.disabled || isPending}
                  className={errorClassName}
                />
              ) : fieldConfig.type === 'textarea' ? (
                <Textarea
                  placeholder={fieldConfig.placeholder}
                  disabled={fieldConfig.disabled || isPending}
                  className={`mt-1 ${errorClassName}`}
                  rows={fieldConfig.rows}
                  {...field}
                  value={field.value || ''}
                />
              ) : fieldConfig.type === 'datepicker' ? (
                <DatePicker
                  value={field.value as Date | null | undefined}
                  onChange={(date) => field.onChange(date)}
                  placeholder={fieldConfig.placeholder || '日付を選択'}
                  disabled={fieldConfig.disabled || isPending}
                  className={hasError ? 'border-red-500' : ''}
                />
              ) : fieldConfig.type === 'boolean' ? (
                <div className="flex items-center gap-3 mt-1">
                  <Switch
                    checked={field.value as boolean}
                    onCheckedChange={field.onChange}
                    disabled={fieldConfig.disabled || isPending}
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {field.value ? '有効' : '無効'}
                  </span>
                </div>
              ) : fieldConfig.type === 'select' ? (
                <Select
                  key={`${fieldConfig.name}-${field.value ?? 'none'}-${fieldConfig.options?.length ?? 0}`}
                  value={(() => {
                    // field.valueが空の場合、defaultValuesから値を取得
                    let valueToUse = field.value;
                    if (
                      (valueToUse === undefined || valueToUse === null || valueToUse === '') &&
                      defaultValues
                    ) {
                      const defaultValue = (defaultValues as any)[fieldConfig.name];
                      if (defaultValue !== undefined && defaultValue !== null) {
                        valueToUse = defaultValue;
                      }
                    }

                    // 値がundefined/null/空文字列の場合はundefinedを返す
                    if (valueToUse === undefined || valueToUse === null || valueToUse === '') {
                      return undefined;
                    }

                    // 文字列に変換
                    const stringValue = valueToUse.toString();

                    // optionsが存在し、かつロードされている場合のみ存在チェックを行う
                    if (fieldConfig.options && fieldConfig.options.length > 0) {
                      const optionExists = fieldConfig.options.some(
                        (option) => option.value.toString() === stringValue,
                      );
                      return optionExists ? stringValue : undefined;
                    }

                    // optionsがまだロードされていない場合は、値をそのまま返す
                    return stringValue;
                  })()}
                  onValueChange={(value) => {
                    // 空文字列の場合はundefinedに変換してフォームに設定
                    if (value === '') {
                      field.onChange(undefined);
                      return;
                    }

                    // option.valueの型に合わせて変換
                    const matchedOption = fieldConfig.options?.find(
                      (option) => option.value.toString() === value,
                    );
                    if (matchedOption) {
                      // option.valueの元の型を保持
                      field.onChange(matchedOption.value);
                    } else {
                      field.onChange(value);
                    }
                  }}
                  disabled={fieldConfig.disabled || isPending}
                >
                  <SelectTrigger
                    className={cn('mt-1', hasError && 'border-red-500 focus:ring-red-500')}
                  >
                    <SelectValue placeholder={fieldConfig.placeholder || '選択してください'} />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldConfig.options
                      ?.filter(
                        (option) =>
                          option.value !== '' &&
                          option.value !== null &&
                          option.value !== undefined,
                      )
                      .map((option) => (
                        <SelectItem key={option.value.toString()} value={option.value.toString()}>
                          {option.label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              ) : fieldConfig.type === 'radio' ? (
                <RadioGroup
                  value={field.value?.toString() || ''}
                  onValueChange={field.onChange}
                  disabled={fieldConfig.disabled || isPending}
                  className="mt-1 flex flex-wrap gap-4"
                >
                  {fieldConfig.options?.map((option) => (
                    <label
                      key={option.value.toString()}
                      className="flex items-center gap-2 text-sm cursor-pointer"
                    >
                      <RadioGroupItem
                        value={option.value.toString()}
                        id={`${fieldConfig.name}-${option.value}`}
                      />
                      {option.label}
                    </label>
                  ))}
                </RadioGroup>
              ) : fieldConfig.type === 'checkbox' ? (
                <div className="mt-1 space-y-2">
                  {fieldConfig.options?.map((option) => {
                    const currentValue = (field.value as (string | number)[]) || [];
                    const isChecked = currentValue.includes(option.value);
                    return (
                      <div key={option.value.toString()} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${fieldConfig.name}-${option.value}`}
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            const newValue = checked
                              ? [...currentValue, option.value]
                              : currentValue.filter((v) => v !== option.value);
                            field.onChange(newValue);
                          }}
                          disabled={fieldConfig.disabled || isPending}
                        />
                        <label
                          htmlFor={`${fieldConfig.name}-${option.value}`}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {option.label}
                        </label>
                      </div>
                    );
                  })}
                </div>
              ) : fieldConfig.type === 'time' ? (
                <TimeInput
                  value={(field.value as string) || ''}
                  onChange={(value) => field.onChange(value)}
                  placeholder={fieldConfig.placeholder || '09:00'}
                  disabled={fieldConfig.disabled || isPending}
                  error={hasError}
                />
              ) : fieldConfig.type === 'datetime' ? (
                <DateTimeInput field={field} className={hasError ? errorClassName : ''} />
              ) : fieldConfig.type === 'color' ? (
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={(field.value as string) || '#000000'}
                    onChange={(e) => field.onChange(e.target.value)}
                    disabled={fieldConfig.disabled || isPending}
                    className="w-10 h-10 rounded border border-gray-300 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <Input
                    type="text"
                    placeholder={fieldConfig.placeholder || '#000000'}
                    disabled={fieldConfig.disabled || isPending}
                    className={`flex-1 ${errorClassName}`}
                    value={(field.value as string) || ''}
                    onChange={(e) => field.onChange(e.target.value)}
                  />
                </div>
              ) : fieldConfig.type === 'multi-email' ? (
                <MultiEmailInput
                  value={(field.value as string[]) || []}
                  onChange={(emails) => field.onChange(emails)}
                  placeholder={fieldConfig.placeholder || 'email@example.com'}
                  disabled={fieldConfig.disabled || isPending}
                  error={hasError}
                />
              ) : (
                <Input
                  type={fieldConfig.type || 'text'}
                  placeholder={fieldConfig.placeholder}
                  disabled={fieldConfig.disabled || isPending}
                  className={`mt-1 ${errorClassName}`}
                  step={fieldConfig.type === 'number' ? fieldConfig.step : undefined}
                  {...field}
                  value={
                    field.value !== undefined && field.value !== null ? String(field.value) : ''
                  }
                  onChange={(e) => field.onChange(e.target.value)}
                />
              )}
            </FormControl>
            {fieldConfig.description && !hasError && (
              <FormDescription className="text-xs text-gray-500 dark:text-gray-400">
                {fieldConfig.description}
              </FormDescription>
            )}
            <FormMessage className="text-sm text-red-600 dark:text-red-400" />
          </FormItem>
        );
      }}
    />
  );
}

export function MasterEdit<T extends Record<string, any>, TFormData extends FieldValues>({
  title,
  description,
  itemName,
  resourceName,
  itemNameColumn = 'name' as keyof T,
  data,
  schema,
  onSubmit,
  onDelete,
  onCancel,
  backUrl,
  showBackButton = true,
  duplicateUrl,
  showDuplicateButton = false,
  headerActions,
  afterFields,
  isLoading,
  isPending,
  error,
  fields,
  defaultValues,
}: MasterEditProps<T, TFormData>) {
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;

  // dataがない場合は新規作成モードとみなす
  const isNew = !data;
  const [isEditing, setIsEditing] = useState(isNew);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // 自動生成ロジック
  const computedBasePath = `/${organizationCode}/manage`;
  const computedBackUrl = backUrl || (resourceName ? `${computedBasePath}/${resourceName}` : '');
  const computedDuplicateUrl =
    duplicateUrl || (resourceName ? `${computedBasePath}/${resourceName}/new` : '');

  const computedTitle =
    title || (itemName ? (isNew ? `${itemName}新規作成` : `${itemName}編集`) : '');
  const computedDescription =
    description ||
    (itemName ? (isNew ? `新しい${itemName}を作成します` : `${itemName}の情報を編集します`) : '');

  const form = useForm<TFormData>({
    // @ts-expect-error - zodResolverとuseFormの型の互換性の問題を回避
    resolver: zodResolver(schema),
    defaultValues: defaultValues || ({} as DefaultValues<TFormData>),
  });

  // defaultValuesが変更されたときにフォームをリセット
  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues);
    }
  }, [defaultValues, form]);

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else if (computedBackUrl) {
      router.push(computedBackUrl);
    }

    if (!isNew) {
      setIsEditing(false);
      if (defaultValues) {
        form.reset(defaultValues);
      }
    }
  };

  const handleSubmit = async (formData: TFormData) => {
    try {
      await onSubmit(formData);
      toast.success(isNew ? '作成しました' : '保存しました');
      if (!isNew) {
        setIsEditing(false);
      }
    } catch (error) {
      const errorMessage = extractErrorMessage(error, '保存に失敗しました');
      toast.error(errorMessage);
      throw error;
    }
  };

  const handleValidationError = () => {
    toast.error('入力内容にエラーがあります。内容を確認してください');
  };

  const handleDelete = async () => {
    if (onDelete) {
      try {
        await onDelete();
        toast.success('削除しました');
        if (computedBackUrl) {
          router.push(computedBackUrl);
        }
      } catch (error) {
        const errorMessage = extractErrorMessage(error, '削除に失敗しました');
        toast.error(errorMessage);
      }
    }
    setDeleteDialogOpen(false);
  };

  const handleDuplicate = () => {
    if (!resourceName) {
      toast.error('リソース名が設定されていません');
      return;
    }

    // 現在のIDを取得（編集画面のURLパラメータから）
    const id = params.id as string | undefined;
    if (!id) {
      toast.error('IDが取得できませんでした');
      return;
    }

    // URLパラメータにIDを付けて新規画面に遷移
    const urlWithParam = `${computedDuplicateUrl}?duplicateFrom=${id}`;
    router.push(urlWithParam);
  };

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="p-6">
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white"></div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">読み込み中...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isNew && !data) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="p-6">
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 mb-4">データが見つかりません</p>
              {showBackButton && computedBackUrl && (
                <Button
                  variant="outline"
                  onClick={() => router.push(computedBackUrl)}
                  size="default"
                  className="flex items-center gap-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 border-gray-300"
                >
                  <ArrowLeft className="h-5 w-5" />
                  一覧に戻る
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="">
        {/* Header */}
        <div className="px-6 py-5">
          {showBackButton && computedBackUrl && (
            <div className="mb-4">
              <Button
                variant="outline"
                size="default"
                onClick={() => router.push(computedBackUrl)}
                disabled={isPending}
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 border-gray-300"
              >
                <ArrowLeft className="h-5 w-5" />
                一覧に戻る
              </Button>
            </div>
          )}
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              {(() => {
                const Icon = getIconByResourceName(resourceName);
                return Icon ? <Icon className="h-6 w-6 text-gray-600" /> : null;
              })()}
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {computedTitle}
                </h1>
                {computedDescription && (
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {computedDescription}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {headerActions && headerActions({ data, isPending })}
              {!isNew && showDuplicateButton && computedDuplicateUrl && (
                <Button
                  variant="outline"
                  size="default"
                  onClick={handleDuplicate}
                  disabled={isPending}
                  className="flex items-center gap-2"
                >
                  <Copy className="h-5 w-5" />
                  複製
                </Button>
              )}
              {!isNew && onDelete && (
                <Button
                  variant="ghost"
                  size="default"
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={isPending}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  削除
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm">
              {extractErrorMessage(error, 'エラーが発生しました')}
            </div>
          )}

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit as any, handleValidationError)}
              className="space-y-6"
            >
              <div className="grid grid-cols-12 gap-x-4 gap-y-8">
                {(() => {
                  const elements: React.ReactNode[] = [];
                  let i = 0;
                  while (i < fields.length) {
                    const fieldConfig = fields[i];
                    if (fieldConfig.group) {
                      const groupId = fieldConfig.group.id;
                      const groupFields: FieldConfig<TFormData>[] = [];
                      const firstGroup = fieldConfig.group;
                      while (i < fields.length && fields[i].group?.id === groupId) {
                        groupFields.push(fields[i]);
                        i++;
                      }
                      elements.push(
                        <div
                          key={`group-${groupId}`}
                          className={cn('col-span-12', firstGroup.wrapperClassName)}
                        >
                          {firstGroup.label && (
                            <div className={cn('mb-1', firstGroup.labelClassName)}>
                              {firstGroup.label}
                            </div>
                          )}
                          {firstGroup.description && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                              {firstGroup.description}
                            </p>
                          )}
                          <div className="grid grid-cols-12 gap-4">
                            {groupFields.map((gf) => (
                              <div
                                key={gf.name}
                                className={cn(resolveColSpan(gf), gf.wrapperClassName)}
                              >
                                {renderFormField(
                                  gf,
                                  form,
                                  organizationCode,
                                  isPending,
                                  defaultValues,
                                )}
                              </div>
                            ))}
                          </div>
                        </div>,
                      );
                    } else {
                      elements.push(
                        <div
                          key={fieldConfig.name}
                          className={cn(resolveColSpan(fieldConfig), fieldConfig.wrapperClassName)}
                        >
                          {renderFormField(
                            fieldConfig,
                            form,
                            organizationCode,
                            isPending,
                            defaultValues,
                          )}
                        </div>,
                      );
                      i++;
                    }
                  }
                  return elements;
                })()}
              </div>

              {afterFields && afterFields({ getValues: form.getValues as () => TFormData })}

              <div className="flex gap-3 pt-4 justify-end">
                <Button type="button" variant="ghost" onClick={handleCancel} disabled={isPending}>
                  キャンセル
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  size="lg"
                  className="min-w-28 bg-blue-800 hover:bg-blue-900 text-white"
                >
                  {isPending ? '保存中...' : '保存'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>

      {/* 削除確認ダイアログ */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`${itemName || 'データ'}の削除`}
        description={
          data
            ? `「${data[itemNameColumn] || 'この項目'}」を削除します。この操作は取り消せません。`
            : `この${itemName || 'データ'}を削除します。この操作は取り消せません。`
        }
        onConfirm={handleDelete}
      />
    </div>
  );
}
