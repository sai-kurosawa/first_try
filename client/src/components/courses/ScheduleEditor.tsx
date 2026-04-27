'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/common/Select';
import { RadioGroup, RadioGroupItem } from '@/components/common/Radio';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus, Edit2, X, Check, Eye, ExternalLink } from 'lucide-react';
import { ScheduleResponseDto } from '@/api/model';
import {
  useScheduleControllerCreate,
  useScheduleControllerUpdate,
  useScheduleControllerRemove,
  useScheduleControllerFindAll,
  getScheduleControllerFindAllQueryKey,
} from '@/api/generated/schedules/schedules';
import { useStoreControllerFindOne } from '@/api/generated/stores/stores';
import { useSessionControllerFindAll } from '@/api/generated/sessions/sessions';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TimeInput } from '@/components/common/TimeInput';
import { DatePicker } from '@/components/common/DatePicker';
import { extractErrorMessage } from '@/lib/error-utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import Link from 'next/link';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { parseUTCToJSTDate } from '@/lib/timezone-utils';
import { WEEKDAY_OPTIONS, WEEKDAY_JP_SHORT } from '@/lib/calendar-utils';

export interface ScheduleFormData {
  startTime: string;
  endTime: string;
  recurrencePattern: 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly';
  recurrenceWeekdays: string[];
  recurrenceStartAt: string;
  recurrenceEndAt: string;
  recurrenceCount?: number;
  exceptionDates: string;
}

interface ScheduleEditorProps {
  organizationCode: string;
  courseId: string | null; // nullの場合は新規作成前
  storeId?: string;
  disabled?: boolean;
}

const toDateLocal = (iso?: string) => {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch {
    return '';
  }
};

const toUndefined = (value: unknown) => (value === '' ? undefined : value);
const toUndefinedNumber = (value: unknown) =>
  value === '' || value === null || value === undefined ? undefined : Number(value);

const dateToISOString = (dateStr?: string) => {
  if (!dateStr || dateStr === '') return undefined;
  try {
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) return undefined;
    return date.toISOString();
  } catch {
    return undefined;
  }
};

const parseRecurrence = (
  pattern?: string,
): {
  recurrencePattern: ScheduleFormData['recurrencePattern'];
  recurrenceWeekdays: string[];
} => {
  if (!pattern) return { recurrencePattern: 'none', recurrenceWeekdays: [] };
  const [kind, days] = pattern.split(':');
  if (kind === 'weekly' || kind === 'biweekly') {
    return {
      recurrencePattern: kind,
      recurrenceWeekdays: days ? days.split(',') : [],
    };
  }
  if (kind === 'daily' || kind === 'monthly') {
    return { recurrencePattern: kind, recurrenceWeekdays: [] };
  }
  return { recurrencePattern: 'none', recurrenceWeekdays: [] };
};

const buildRecurrencePattern = (pattern: string, weekdays?: string[]) => {
  if (!pattern || pattern === 'none') return undefined;
  if ((pattern === 'weekly' || pattern === 'biweekly') && weekdays?.length) {
    return `${pattern}:${weekdays.join(',')}`;
  }
  return pattern;
};

export function ScheduleEditor({
  organizationCode,
  courseId,
  storeId,
  disabled = false,
}: ScheduleEditorProps) {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showSessions, setShowSessions] = useState(false);

  // 店舗情報を取得（プレビュー用）
  const { data: storeData } = useStoreControllerFindOne(organizationCode, storeId || '', {
    query: {
      enabled: !!storeId,
    },
  });

  // プレビューURL
  const previewUrl = useMemo(() => {
    if (!storeData?.code || !courseId) return null;
    return `/${organizationCode}/${storeData.code}?courseId=${courseId}`;
  }, [organizationCode, storeData?.code, courseId]);

  // 予約枠一覧を取得
  const { data: sessionsResponse, isLoading: isLoadingSessions } = useSessionControllerFindAll(
    organizationCode,
    {
      limit: 1000,
      courseId: courseId || undefined,
      storeId: storeId || '',
    },
    {
      query: {
        enabled: !!courseId && !!storeId && showSessions,
      },
    },
  );

  const sessions = useMemo(() => sessionsResponse?.items ?? [], [sessionsResponse?.items]);
  const [formData, setFormData] = useState<ScheduleFormData>({
    startTime: '',
    endTime: '',
    recurrencePattern: 'none',
    recurrenceWeekdays: [],
    recurrenceStartAt: '',
    recurrenceEndAt: '',
    recurrenceCount: undefined,
    exceptionDates: '',
  });

  // 既存のスケジュールを取得
  const { data: schedulesResponse, isLoading } = useScheduleControllerFindAll(
    organizationCode,
    {
      limit: 1000,
      courseId: courseId || undefined,
      storeId: storeId || '',
    },
    {
      query: {
        enabled: !!courseId && !!storeId,
      },
    },
  );

  const schedules = useMemo(() => schedulesResponse?.items ?? [], [schedulesResponse?.items]);

  const createScheduleMutation = useScheduleControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
        toast.success('スケジュールを追加しました');
        resetForm();
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, 'スケジュールの追加に失敗しました'));
      },
    },
  });

  const updateScheduleMutation = useScheduleControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
        toast.success('スケジュールを更新しました');
        setEditingId(null);
        resetForm();
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, 'スケジュールの更新に失敗しました'));
      },
    },
  });

  const deleteScheduleMutation = useScheduleControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
        toast.success('スケジュールを削除しました');
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, 'スケジュールの削除に失敗しました'));
      },
    },
  });

  const resetForm = () => {
    setFormData({
      startTime: '',
      endTime: '',
      recurrencePattern: 'none',
      recurrenceWeekdays: [],
      recurrenceStartAt: '',
      recurrenceEndAt: '',
      recurrenceCount: undefined,
      exceptionDates: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (schedule: ScheduleResponseDto) => {
    const { recurrencePattern, recurrenceWeekdays } = parseRecurrence(schedule.recurrencePattern);
    setFormData({
      startTime: schedule.startTime || '',
      endTime: schedule.endTime || '',
      recurrencePattern,
      recurrenceWeekdays,
      recurrenceStartAt: toDateLocal(schedule.recurrenceStartAt),
      recurrenceEndAt: toDateLocal(schedule.recurrenceEndAt),
      recurrenceCount: schedule.recurrenceCount ?? undefined,
      exceptionDates: schedule.exceptionDates || '',
    });
    setEditingId(schedule.id);
    setShowForm(true);
  };

  const handleNewSchedule = () => {
    resetForm();
    setShowForm(true);
  };

  const handleCancel = () => {
    resetForm();
  };

  const handleSubmit = async () => {
    if (!courseId) {
      toast.error('メニューIDが設定されていません');
      return;
    }

    if (!formData.startTime || !formData.endTime) {
      toast.error('開始時刻と終了時刻を入力してください');
      return;
    }

    const data = {
      courseId,
      startTime: formData.startTime,
      endTime: formData.endTime,
      recurrencePattern: buildRecurrencePattern(
        formData.recurrencePattern,
        formData.recurrenceWeekdays,
      ),
      recurrenceStartAt: dateToISOString(formData.recurrenceStartAt),
      recurrenceEndAt: dateToISOString(formData.recurrenceEndAt),
      recurrenceCount: toUndefinedNumber(formData.recurrenceCount),
      exceptionDates: toUndefined(formData.exceptionDates) as string | undefined,
    };

    if (editingId) {
      await updateScheduleMutation.mutateAsync({
        organizationCode,
        id: editingId,
        data: data as any,
      });
    } else {
      await createScheduleMutation.mutateAsync({
        organizationCode,
        data: data as any,
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('このスケジュールを削除しますか？')) {
      return;
    }
    await deleteScheduleMutation.mutateAsync({ organizationCode, id });
  };

  const handleFieldChange = (field: keyof ScheduleFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleWeekdayToggle = (weekday: string) => {
    setFormData((prev) => {
      const weekdays = prev.recurrenceWeekdays || [];
      const newWeekdays = weekdays.includes(weekday)
        ? weekdays.filter((w) => w !== weekday)
        : [...weekdays, weekday];
      return { ...prev, recurrenceWeekdays: newWeekdays };
    });
  };

  if (!courseId) {
    return (
      <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          メニューを保存後、スケジュールを追加できます。
        </p>
      </div>
    );
  }

  const isPending =
    createScheduleMutation.isPending ||
    updateScheduleMutation.isPending ||
    deleteScheduleMutation.isPending;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          メニュースケジュール
        </h3>
        {!showForm && (
          <div className="flex gap-2">
            {courseId && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowSessions(true)}
                disabled={disabled || isPending}
                className="flex items-center gap-2"
              >
                <Eye className="h-4 w-4" />
                クラス枠一覧
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleNewSchedule}
              disabled={disabled || isPending}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              新規追加
            </Button>
          </div>
        )}
      </div>

      {/* フォーム */}
      {showForm && (
        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* 開始時刻 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                開始時刻 <span className="text-red-500">*</span>
              </label>
              <TimeInput
                value={formData.startTime}
                onChange={(value) => handleFieldChange('startTime', value)}
                placeholder="09:00"
                disabled={disabled || isPending}
              />
            </div>

            {/* 終了時刻 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                終了時刻 <span className="text-red-500">*</span>
              </label>
              <TimeInput
                value={formData.endTime}
                onChange={(value) => handleFieldChange('endTime', value)}
                placeholder="10:00"
                disabled={disabled || isPending}
              />
            </div>

            {/* 繰り返しパターン */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                繰り返しパターン
              </label>
              <RadioGroup
                value={formData.recurrencePattern}
                onValueChange={(value) =>
                  handleFieldChange(
                    'recurrencePattern',
                    value as ScheduleFormData['recurrencePattern'],
                  )
                }
                disabled={disabled || isPending}
                className="flex flex-wrap gap-4"
              >
                {[
                  { value: 'none', label: '無し' },
                  { value: 'daily', label: '毎日' },
                  { value: 'weekly', label: '毎週' },
                  { value: 'biweekly', label: '隔週' },
                  { value: 'monthly', label: '毎月' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <RadioGroupItem value={option.value} id={`recurrence-${option.value}`} />
                    {option.label}
                  </label>
                ))}
              </RadioGroup>
            </div>

            {/* 曜日（毎週/隔週の場合） */}
            {(formData.recurrencePattern === 'weekly' ||
              formData.recurrencePattern === 'biweekly') && (
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  曜日 <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {WEEKDAY_OPTIONS.map((opt) => {
                    const checked = formData.recurrenceWeekdays.includes(opt.value);
                    return (
                      <div key={opt.value} className="flex items-center gap-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => handleWeekdayToggle(opt.value)}
                            disabled={disabled || isPending}
                          />
                          {opt.label}
                        </label>
                        {/* 日曜日の隣に「祝」を追加 */}
                        {opt.value === 'sun' && (
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <Checkbox
                              checked={formData.recurrenceWeekdays.includes('holiday')}
                              onCheckedChange={() => handleWeekdayToggle('holiday')}
                              disabled={disabled || isPending}
                            />
                            祝
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 開始日 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                開始日
              </label>
              <DatePicker
                value={
                  formData.recurrenceStartAt
                    ? new Date(formData.recurrenceStartAt + 'T00:00:00')
                    : null
                }
                onChange={(date) =>
                  handleFieldChange('recurrenceStartAt', date ? format(date, 'yyyy-MM-dd') : '')
                }
                disabled={disabled || isPending}
                placeholder="開始日を選択"
              />
            </div>

            {/* 終了日 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                終了日
              </label>
              <DatePicker
                value={
                  formData.recurrenceEndAt ? new Date(formData.recurrenceEndAt + 'T00:00:00') : null
                }
                onChange={(date) =>
                  handleFieldChange('recurrenceEndAt', date ? format(date, 'yyyy-MM-dd') : '')
                }
                disabled={disabled || isPending}
                placeholder="終了日を選択"
              />
            </div>

            {/* 繰り返し回数 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                繰り返し回数
              </label>
              <Input
                type="number"
                value={formData.recurrenceCount || ''}
                onChange={(e) =>
                  handleFieldChange(
                    'recurrenceCount',
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                placeholder="例: 10"
                disabled={disabled || isPending}
                min={1}
              />
            </div>

            {/* 除外日 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                除外日
              </label>
              <Input
                type="text"
                value={formData.exceptionDates}
                onChange={(e) => handleFieldChange('exceptionDates', e.target.value)}
                placeholder="カンマ区切りで指定 (例: 2025-01-03,2025-01-10)"
                disabled={disabled || isPending}
              />
            </div>
          </div>

          {/* ボタン */}
          <div className="flex gap-2 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={disabled || isPending}
            >
              <X className="h-4 w-4 mr-1" />
              キャンセル
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSubmit}
              disabled={disabled || isPending}
              className="bg-black hover:bg-gray-800 text-white"
            >
              {editingId ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  更新
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-1" />
                  追加
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* スケジュール一覧 */}
      {isLoading ? (
        <div className="text-center py-4 text-sm text-gray-500">読み込み中...</div>
      ) : schedules.length === 0 ? (
        <div className="text-sm text-gray-500 dark:text-gray-400 py-4 text-center border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
          スケジュールがありません。新規追加ボタンでスケジュールを追加してください。
        </div>
      ) : (
        <div className="space-y-2">
          {schedules.map((schedule) => {
            const { recurrencePattern, recurrenceWeekdays } = parseRecurrence(
              schedule.recurrencePattern,
            );
            const isEditing = editingId === schedule.id;

            return (
              <div
                key={schedule.id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  isEditing
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                }`}
                onClick={() => !isEditing && handleEdit(schedule)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="font-medium text-gray-700 dark:text-gray-300">時間:</span>{' '}
                      {schedule.startTime} - {schedule.endTime}
                    </div>
                    {recurrencePattern !== 'none' && (
                      <>
                        <div>
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            繰り返し:
                          </span>{' '}
                          {recurrencePattern === 'daily'
                            ? '毎日'
                            : recurrencePattern === 'weekly'
                              ? '毎週'
                              : recurrencePattern === 'biweekly'
                                ? '隔週'
                                : '毎月'}
                          {recurrenceWeekdays.length > 0 &&
                            (() => {
                              // 曜日を正しい順序でソート（月〜日、最後に祝日）
                              const WEEKDAY_ORDER = [
                                'mon',
                                'tue',
                                'wed',
                                'thu',
                                'fri',
                                'sat',
                                'sun',
                                'holiday',
                              ] as const;
                              const sortedWeekdays = [...recurrenceWeekdays].sort((a, b) => {
                                const aIndex = WEEKDAY_ORDER.indexOf(a as any);
                                const bIndex = WEEKDAY_ORDER.indexOf(b as any);
                                if (aIndex === -1) return 1;
                                if (bIndex === -1) return -1;
                                return aIndex - bIndex;
                              });
                              return ` (${sortedWeekdays.map((w) => WEEKDAY_JP_SHORT[w] || w).join('・')})`;
                            })()}
                        </div>
                        {schedule.recurrenceStartAt && (
                          <div>
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              開始日:
                            </span>{' '}
                            {toDateLocal(schedule.recurrenceStartAt)}
                          </div>
                        )}
                        {schedule.recurrenceEndAt && (
                          <div>
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              終了日:
                            </span>{' '}
                            {toDateLocal(schedule.recurrenceEndAt)}
                          </div>
                        )}
                        {schedule.recurrenceCount && (
                          <div>
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              繰り返し回数:
                            </span>{' '}
                            {schedule.recurrenceCount}回
                          </div>
                        )}
                        {schedule.exceptionDates && (
                          <div className="col-span-2">
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              除外日:
                            </span>{' '}
                            {schedule.exceptionDates}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  {!isEditing && (
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(schedule)}
                        disabled={disabled || isPending}
                        title="編集"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(schedule.id)}
                        disabled={disabled || isPending}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="削除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 予約枠一覧ダイアログ */}
      {courseId && (
        <Dialog open={showSessions} onOpenChange={setShowSessions}>
          <DialogContent className="max-w-4xl max-h-[90vh] w-full">
            <DialogHeader>
              <DialogTitle>クラス枠一覧</DialogTitle>
              <DialogDescription>
                このメニューのスケジュールから生成されたクラス枠一覧です
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              {isLoadingSessions ? (
                <div className="text-center py-8 text-sm text-gray-500">読み込み中...</div>
              ) : sessions.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-500">クラス枠がありません</div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto max-h-[60vh]">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300 border-b">
                            日付
                          </th>
                          <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300 border-b">
                            開始
                          </th>
                          <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300 border-b">
                            終了
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {sessions
                          .sort(
                            (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
                          )
                          .map((session) => {
                            const startDate = parseUTCToJSTDate(session.startAt);
                            const endDate = parseUTCToJSTDate(session.endAt);
                            return (
                              <tr
                                key={session.id}
                                className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                              >
                                <td className="px-4 py-3 text-gray-900 dark:text-gray-100">
                                  {startDate
                                    ? format(startDate, 'yyyy年MM月dd日(E)', { locale: ja })
                                    : '-'}
                                </td>
                                <td className="px-4 py-3 text-gray-900 dark:text-gray-100">
                                  {startDate ? format(startDate, 'HH:mm') : '-'}
                                </td>
                                <td className="px-4 py-3 text-gray-900 dark:text-gray-100">
                                  {endDate ? format(endDate, 'HH:mm') : '-'}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t text-sm text-gray-600 dark:text-gray-400">
                    合計: {sessions.length}件
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* プレビューダイアログ */}
      {previewUrl && (
        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-6xl max-h-[90vh] w-full">
            <DialogHeader>
              <DialogTitle>一般向けカレンダー画面のプレビュー</DialogTitle>
              <DialogDescription>
                このメニューの一般向けカレンダー画面をプレビューできます
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex justify-end">
                <Link href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <ExternalLink className="h-4 w-4" />
                    新しいタブで開く
                  </Button>
                </Link>
              </div>
              <div className="border rounded-lg overflow-hidden" style={{ height: '70vh' }}>
                <iframe
                  src={previewUrl}
                  className="w-full h-full"
                  title="カレンダープレビュー"
                  style={{ border: 'none' }}
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
