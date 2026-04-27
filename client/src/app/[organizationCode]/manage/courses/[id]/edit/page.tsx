'use client';

import { useMemo, useState } from 'react';
import {
  useCourseControllerFindOne,
  useCourseControllerUpdate,
  useCourseControllerRemove,
  getCourseControllerFindAllQueryKey,
  getCourseControllerFindOneQueryKey,
} from '@/api/generated/courses/courses';
import { useStoreControllerFindAll } from '@/api/generated/stores/stores';
import { useMailTemplateControllerFindAll } from '@/api/generated/mail-templates/mail-templates';
import { useSessionControllerFindAll } from '@/api/generated/sessions/sessions';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { courseUpdateSchema, courseUpdateFields, CourseUpdateFormData } from '@/lib/course-utils';
import { ReservationFormField } from '@/components/courses/ReservationFormFieldsEditor';
import {
  ReminderMailTemplatesEditor,
  ReminderMailTemplate,
} from '@/components/courses/ReminderMailTemplatesEditor';
import { ScheduleFormInput } from '@/components/courses/SchedulesFormEditor';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { Button } from '@/components/ui/button';
import { ExternalLink, Calendar, Eye, Copy } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { parseUTCToJSTDate } from '@/lib/timezone-utils';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export default function EditCoursePage() {
  const { organizationCode, id } = useAdminParams();
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();
  const [showSessions, setShowSessions] = useState(false);

  const { data, isLoading, error } = useCourseControllerFindOne(organizationCode, id);
  const { data: storesResponse, isLoading: isLoadingStores } = useStoreControllerFindAll(
    organizationCode,
    {
      limit: 1000,
    },
  );
  const { data: mailTemplatesResponse, isLoading: isLoadingMailTemplates } =
    useMailTemplateControllerFindAll(
      organizationCode,
      {
        limit: 1000,
        storeId: selectedStoreId || '',
      },
      {
        query: {
          enabled: !!selectedStoreId,
        },
      },
    );
  const stores = storesResponse?.items ?? [];
  const mailTemplates = mailTemplatesResponse?.items ?? [];

  // 予約枠一覧を取得
  const { data: sessionsResponse, isLoading: isLoadingSessions } = useSessionControllerFindAll(
    organizationCode,
    {
      limit: 1000,
      courseId: id || undefined,
      storeId: data?.storeId || '',
    },
    {
      query: {
        enabled: !!id && !!data?.storeId && showSessions,
      },
    },
  );

  const sessions = useMemo(() => sessionsResponse?.items ?? [], [sessionsResponse?.items]);

  const updateCourseMutation = useCourseControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteCourseMutation = useCourseControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const storeOptions = useMemo(() => {
    const options = stores.map((s) => ({ value: s.id, label: s.name }));
    if (data?.storeId && !options.find((o) => o.value === data.storeId)) {
      options.push({ value: data.storeId, label: `不明な店舗 (${data.storeId})` });
    }
    return options;
  }, [stores, data?.storeId]);

  // 一般向けカレンダー画面へのリンク用の店舗情報を取得
  const storeForCalendar = useMemo(() => {
    if (!data?.storeId) return null;
    return stores.find((s) => s.id === data.storeId);
  }, [stores, data?.storeId]);

  // 一般向けカレンダー画面のURL
  const calendarUrl = useMemo(() => {
    if (!storeForCalendar?.code) return null;
    return `/${organizationCode}/${storeForCalendar.code}?courseId=${id}`;
  }, [organizationCode, storeForCalendar?.code, id]);

  const mailTemplateOptions = useMemo(() => {
    const options = mailTemplates
      .filter((t) => t.isActive)
      .map((t) => ({ value: t.id, label: t.name }));
    if (
      data?.confirmationMailTemplateId &&
      !options.find((o) => o.value === data.confirmationMailTemplateId)
    ) {
      options.push({
        value: data.confirmationMailTemplateId,
        label: `不明なメールテンプレート (${data.confirmationMailTemplateId})`,
      });
    }
    if (data?.cancelMailTemplateId && !options.find((o) => o.value === data.cancelMailTemplateId)) {
      options.push({
        value: data.cancelMailTemplateId,
        label: `不明なメールテンプレート (${data.cancelMailTemplateId})`,
      });
    }
    return options;
  }, [mailTemplates, data?.confirmationMailTemplateId, data?.cancelMailTemplateId]);

  const defaultValues = useMemo((): CourseUpdateFormData | undefined => {
    if (!data || !storesResponse) return undefined;
    return {
      name: data.name || '',
      description: data.description || '',
      storeId: data.storeId || '',
      rank: data.rank ?? 0,
      capacity: data.capacity ?? 1,
      duration: (() => {
        const d = data.duration ?? 60;
        return Math.max(0, Math.round(d / 15) * 15);
      })(),
      basePrice: data.basePrice ?? 0,
      requirements: data.requirements || '',
      itemsToBring: data.itemsToBring || '',
      notes: data.notes || '',
      imageUrl: data.imageUrl || '',
      videoUrl: data.videoUrl || '',
      courseListImageUrl: (data as { courseListImageUrl?: string }).courseListImageUrl || '',
      courseListDescription:
        (data as { courseListDescription?: string }).courseListDescription || '',
      bookingPageDescription:
        (data as { bookingPageDescription?: string }).bookingPageDescription || '',
      isActive: data.isActive ?? true,
      validStartAt:
        data.validStartAt && !isNaN(new Date(data.validStartAt as unknown as string).getTime())
          ? new Date(data.validStartAt as unknown as string)
          : null,
      validEndAt:
        data.validEndAt && !isNaN(new Date(data.validEndAt as unknown as string).getTime())
          ? new Date(data.validEndAt as unknown as string)
          : null,
      isCancellable: data.isCancellable ?? false,
      cancelHours: data.cancelHours ?? undefined,
      acceptStartDays: data.acceptStartDays ?? undefined,
      acceptHours: data.acceptHours ?? undefined,
      showName: data.showName ?? true,
      showNameKana: data.showNameKana ?? false,
      showGender: data.showGender ?? false,
      showBirthDate: data.showBirthDate ?? false,
      showAge: data.showAge ?? false,
      showPhone: data.showPhone ?? true,
      showNotes: data.showNotes ?? true,
      showReferralSource: data.showReferralSource ?? false,
      showPurpose: data.showPurpose ?? false,
      showParticipantCount:
        (data as { showParticipantCount?: boolean }).showParticipantCount ?? true,
      reservationFormFields: data.reservationFormFields
        ? Array.isArray(data.reservationFormFields)
          ? (data.reservationFormFields as unknown as ReservationFormField[])
          : []
        : [],
      confirmationMailTemplateId: data.confirmationMailTemplateId || '',
      cancelMailTemplateId: data.cancelMailTemplateId || '',
      reminderMailTemplates:
        data.reminderMailTemplates?.map((t) => ({
          mailTemplateId: t.mailTemplateId,
          hoursBefore: t.hoursBefore,
        })) || [],
      schedules:
        data.schedules?.map((s) => {
          // UTCのISO文字列をJSTのDateオブジェクトに変換してから日付文字列を取得
          const recurrenceStartAtJST = s.recurrenceStartAt
            ? parseUTCToJSTDate(s.recurrenceStartAt)
            : null;
          const recurrenceEndAtJST = s.recurrenceEndAt
            ? parseUTCToJSTDate(s.recurrenceEndAt)
            : null;

          return {
            id: s.id,
            startTime: s.startTime,
            endTime: s.endTime,
            recurrencePattern: s.recurrencePattern,
            recurrenceStartAt: recurrenceStartAtJST
              ? format(recurrenceStartAtJST, 'yyyy-MM-dd')
              : undefined,
            recurrenceEndAt: recurrenceEndAtJST
              ? format(recurrenceEndAtJST, 'yyyy-MM-dd')
              : undefined,
            recurrenceCount: s.recurrenceCount,
            exceptionDates: s.exceptionDates,
          };
        }) || [],
    };
  }, [data, storesResponse]);

  const isDataReady = !!(data && storesResponse && mailTemplatesResponse && defaultValues);

  const reminderMailTemplates = useMemo(() => {
    return mailTemplates
      .filter((t) => t.isActive)
      .map((t) => ({
        id: t.id,
        name: t.name,
        hoursBefore: 0, // デフォルト値、ユーザーが設定可能
      }));
  }, [mailTemplates]);

  const fields = useMemo(
    () =>
      courseUpdateFields
        .filter((f) => f.name !== 'storeId')
        .map((f) =>
          f.name === 'imageUrl' || f.name === 'courseListImageUrl'
            ? { ...f, organizationCode, category: 'courses' as const }
            : f.name === 'confirmationMailTemplateId'
              ? { ...f, options: mailTemplateOptions }
              : f.name === 'cancelMailTemplateId'
                ? { ...f, options: mailTemplateOptions }
                : f.name === 'reminderMailTemplates'
                  ? {
                      ...f,
                      render: ({ field, form }: { field: any; form?: any }) => {
                        const fieldErrors = form?.formState?.errors?.reminderMailTemplates;
                        return (
                          <ReminderMailTemplatesEditor
                            value={(field.value as ReminderMailTemplate[]) || []}
                            onChange={(value) => field.onChange(value)}
                            availableTemplates={reminderMailTemplates}
                            errors={Array.isArray(fieldErrors) ? fieldErrors : undefined}
                          />
                        );
                      },
                    }
                  : f,
        ),
    [organizationCode, mailTemplateOptions, reminderMailTemplates],
  );

  if (isLoading || isLoadingStores || isLoadingMailTemplates || !isDataReady) {
    return (
      <EmployeeLayout>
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
      </EmployeeLayout>
    );
  }

  return (
    <EmployeeLayout>
      <div className="space-y-6">
        <MasterEdit
          itemName="メニュー"
          resourceName="courses"
          data={data}
          schema={courseUpdateSchema}
          defaultValues={defaultValues}
          showDuplicateButton={true}
          headerActions={({ isPending }) => (
            <div className="flex gap-2">
              {id && data?.storeId && (
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={() => setShowSessions(true)}
                  disabled={isPending}
                  className="flex items-center gap-2"
                >
                  <Eye className="h-5 w-5" />
                  クラス枠一覧
                </Button>
              )}
              {calendarUrl && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    disabled={isPending}
                    className="flex items-center gap-2"
                    onClick={async () => {
                      const url =
                        typeof window !== 'undefined'
                          ? `${window.location.origin}${calendarUrl}`
                          : calendarUrl;
                      try {
                        await navigator.clipboard.writeText(url);
                        toast.success('URLをコピーしました');
                      } catch {
                        toast.error('URLのコピーに失敗しました');
                      }
                    }}
                  >
                    <Copy className="h-5 w-5" />
                    URLをコピー
                  </Button>
                  <Link href={calendarUrl} target="_blank" rel="noopener noreferrer">
                    <Button
                      variant="outline"
                      size="default"
                      disabled={isPending}
                      className="flex items-center gap-2"
                    >
                      <Calendar className="h-5 w-5" />
                      カレンダーを開く
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          )}
          onSubmit={async (formData) => {
            const reservationFormFields =
              Array.isArray(formData.reservationFormFields) &&
              formData.reservationFormFields.length > 0
                ? (formData.reservationFormFields as any)
                : undefined;

            await updateCourseMutation.mutateAsync({
              organizationCode,
              id,
              data: {
                name: formData.name,
                description: formData.description,
                rank: formData.rank ?? 0,
                capacity: formData.capacity,
                duration: formData.duration,
                basePrice: formData.basePrice,
                requirements: formData.requirements,
                itemsToBring: formData.itemsToBring,
                notes: formData.notes,
                imageUrl: formData.imageUrl,
                videoUrl: formData.videoUrl,
                courseListImageUrl: formData.courseListImageUrl,
                courseListDescription: formData.courseListDescription,
                bookingPageDescription: formData.bookingPageDescription,
                isActive: formData.isActive,
                validStartAt: formData.validStartAt
                  ? formData.validStartAt.toISOString()
                  : undefined,
                validEndAt: formData.validEndAt ? formData.validEndAt.toISOString() : undefined,
                isCancellable: formData.isCancellable,
                cancelHours: formData.cancelHours,
                acceptStartDays: formData.acceptStartDays,
                acceptHours: formData.acceptHours,
                showName: formData.showName,
                showNameKana: formData.showNameKana,
                showGender: formData.showGender,
                showBirthDate: formData.showBirthDate,
                showAge: formData.showAge,
                showPhone: formData.showPhone,
                showNotes: formData.showNotes,
                showReferralSource: formData.showReferralSource,
                showPurpose: formData.showPurpose,
                showParticipantCount: formData.showParticipantCount,
                reservationFormFields,
                confirmationMailTemplateId:
                  formData.confirmationMailTemplateId &&
                  formData.confirmationMailTemplateId.trim() !== ''
                    ? formData.confirmationMailTemplateId
                    : undefined,
                cancelMailTemplateId:
                  formData.cancelMailTemplateId && formData.cancelMailTemplateId.trim() !== ''
                    ? formData.cancelMailTemplateId
                    : undefined,
                reminderMailTemplates:
                  formData.reminderMailTemplates && formData.reminderMailTemplates.length > 0
                    ? formData.reminderMailTemplates.filter(
                        (t) => t.mailTemplateId && t.mailTemplateId.trim() !== '',
                      )
                    : undefined,
                schedules:
                  formData.schedules !== undefined
                    ? formData.schedules
                        .filter(
                          (s) =>
                            s.startTime &&
                            s.startTime.trim() !== '' &&
                            s.endTime &&
                            s.endTime.trim() !== '',
                        )
                        .map((s) => ({
                          id: s.id,
                          startTime: s.startTime,
                          endTime: s.endTime,
                          recurrencePattern: s.recurrencePattern,
                          recurrenceStartAt: s.recurrenceStartAt
                            ? new Date(s.recurrenceStartAt + 'T00:00:00').toISOString()
                            : undefined,
                          recurrenceEndAt: s.recurrenceEndAt
                            ? new Date(s.recurrenceEndAt + 'T00:00:00').toISOString()
                            : undefined,
                          recurrenceCount: s.recurrenceCount,
                          exceptionDates: s.exceptionDates,
                        }))
                    : undefined,
              } as any,
            });
          }}
          onDelete={async () => {
            await deleteCourseMutation.mutateAsync({ organizationCode, id });
          }}
          isPending={updateCourseMutation.isPending || deleteCourseMutation.isPending}
          error={
            (error as Error | null | undefined) ??
            (updateCourseMutation.error as Error | null | undefined) ??
            (deleteCourseMutation.error as Error | null | undefined) ??
            null
          }
          fields={fields}
        />

        {/* 予約枠一覧ダイアログ */}
        {id && data?.storeId && (
          <Dialog open={showSessions} onOpenChange={setShowSessions}>
            <DialogContent className="max-w-4xl max-h-[90vh] w-full">
              <DialogHeader>
                <DialogTitle>予約枠一覧</DialogTitle>
                <DialogDescription>
                  このメニューのスケジュールから生成された予約枠一覧です
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4">
                {isLoadingSessions ? (
                  <div className="text-center py-8 text-sm text-gray-500">読み込み中...</div>
                ) : sessions.length === 0 ? (
                  <div className="text-center py-8 text-sm text-gray-500">予約枠がありません</div>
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
                              (a, b) =>
                                new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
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
      </div>
    </EmployeeLayout>
  );
}
