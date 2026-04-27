'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  useCourseControllerCreate,
  useCourseControllerFindOne,
  getCourseControllerFindAllQueryKey,
} from '@/api/generated/courses/courses';
import { useMailTemplateControllerFindAll } from '@/api/generated/mail-templates/mail-templates';
import { useRouter } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { courseCreateSchema, courseCreateFields, CourseCreateFormData } from '@/lib/course-utils';
import {
  ReminderMailTemplatesEditor,
  ReminderMailTemplate,
} from '@/components/courses/ReminderMailTemplatesEditor';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

export default function NewCoursePage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { selectedStoreId } = useSelectedStoreStore();
  const searchParams = useSearchParams();
  const duplicateFromId = searchParams.get('duplicateFrom');

  // 複製元のデータを取得
  const { data: duplicateData } = useCourseControllerFindOne(
    organizationCode,
    duplicateFromId || '',
    {
      query: {
        enabled: !!duplicateFromId,
      },
    },
  );

  const { data: mailTemplatesResponse } = useMailTemplateControllerFindAll(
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
  const mailTemplates = mailTemplatesResponse?.items ?? [];

  const createCourseMutation = useCourseControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/courses`);
      },
    },
  });

  const defaultValues: CourseCreateFormData = useMemo(() => {
    if (duplicateData) {
      // 複製データがある場合はそれを使用
      return {
        name: duplicateData.name || '',
        description: duplicateData.description || '',
        storeId: duplicateData.storeId || selectedStoreId || '',
        rank: duplicateData.rank ?? 0,
        capacity: duplicateData.capacity ?? 1,
        duration: (() => {
          const d = duplicateData.duration ?? 60;
          return Math.max(0, Math.round(d / 15) * 15);
        })(),
        basePrice: duplicateData.basePrice ?? 0,
        requirements: duplicateData.requirements || '',
        itemsToBring: duplicateData.itemsToBring || '',
        notes: duplicateData.notes || '',
        imageUrl: duplicateData.imageUrl || '',
        videoUrl: duplicateData.videoUrl || '',
        courseListImageUrl:
          (duplicateData as { courseListImageUrl?: string }).courseListImageUrl || '',
        courseListDescription:
          (duplicateData as { courseListDescription?: string }).courseListDescription || '',
        bookingPageDescription:
          (duplicateData as { bookingPageDescription?: string }).bookingPageDescription || '',
        isActive: duplicateData.isActive ?? true,
        validStartAt:
          duplicateData.validStartAt &&
          !isNaN(new Date(duplicateData.validStartAt as unknown as string).getTime())
            ? new Date(duplicateData.validStartAt as unknown as string)
            : null,
        validEndAt:
          duplicateData.validEndAt &&
          !isNaN(new Date(duplicateData.validEndAt as unknown as string).getTime())
            ? new Date(duplicateData.validEndAt as unknown as string)
            : null,
        isCancellable: duplicateData.isCancellable ?? false,
        cancelHours: duplicateData.cancelHours,
        acceptStartDays: duplicateData.acceptStartDays,
        acceptHours: duplicateData.acceptHours,
        showName: duplicateData.showName ?? true,
        showNameKana: duplicateData.showNameKana ?? false,
        showGender: duplicateData.showGender ?? false,
        showBirthDate: duplicateData.showBirthDate ?? false,
        showAge: duplicateData.showAge ?? false,
        showPhone: duplicateData.showPhone ?? true,
        showNotes: duplicateData.showNotes ?? true,
        showReferralSource: duplicateData.showReferralSource ?? false,
        showPurpose: duplicateData.showPurpose ?? false,
        showParticipantCount:
          (duplicateData as { showParticipantCount?: boolean }).showParticipantCount ?? true,
        reservationFormFields: (duplicateData.reservationFormFields || []).map((field: any) => ({
          ...field,
          required: field.required ?? false,
        })) as any,
        confirmationMailTemplateId: duplicateData.confirmationMailTemplateId || '',
        cancelMailTemplateId: duplicateData.cancelMailTemplateId || '',
        reminderMailTemplates: duplicateData.reminderMailTemplates || [],
        schedules:
          duplicateData.schedules?.map((s) => ({
            id: s.id,
            startTime: s.startTime,
            endTime: s.endTime,
            recurrencePattern: s.recurrencePattern,
            recurrenceStartAt: s.recurrenceStartAt
              ? new Date(s.recurrenceStartAt).toISOString().split('T')[0]
              : undefined,
            recurrenceEndAt: s.recurrenceEndAt
              ? new Date(s.recurrenceEndAt).toISOString().split('T')[0]
              : undefined,
            recurrenceCount: s.recurrenceCount,
            exceptionDates: s.exceptionDates,
          })) || [],
      };
    }
    // 通常の新規作成
    return {
      name: '',
      description: '',
      storeId: '',
      rank: 0,
      capacity: 1,
      duration: 60,
      basePrice: 0,
      requirements: '',
      itemsToBring: '',
      notes: '',
      imageUrl: '',
      videoUrl: '',
      courseListImageUrl: '',
      courseListDescription: '',
      bookingPageDescription: '',
      isActive: true,
      validStartAt: null,
      validEndAt: null,
      isCancellable: false,
      cancelHours: undefined,
      acceptStartDays: undefined,
      acceptHours: undefined,
      showName: true,
      showNameKana: false,
      showGender: false,
      showBirthDate: false,
      showAge: false,
      showPhone: true,
      showNotes: true,
      showReferralSource: false,
      showPurpose: false,
      showParticipantCount: true,
      reservationFormFields: [],
      confirmationMailTemplateId: '',
      cancelMailTemplateId: '',
      reminderMailTemplates: [],
      schedules: [],
    };
  }, [duplicateData, selectedStoreId]);

  const mailTemplateOptions = mailTemplates
    .filter((t) => t.isActive)
    .map((t) => ({ value: t.id, label: t.name }));
  const reminderMailTemplates = mailTemplates
    .filter((t) => t.isActive)
    .map((t) => ({
      id: t.id,
      name: t.name,
      hoursBefore: 0, // デフォルト値、ユーザーが設定可能
    }));

  const fields = courseCreateFields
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
    );

  return (
    <EmployeeLayout>
      <div className="space-y-6">
        <MasterEdit
          itemName="メニュー"
          resourceName="courses"
          schema={courseCreateSchema}
          defaultValues={defaultValues}
          onSubmit={async (formData) => {
            const reservationFormFields =
              Array.isArray(formData.reservationFormFields) &&
              formData.reservationFormFields.length > 0
                ? (formData.reservationFormFields as any)
                : undefined;

            await createCourseMutation.mutateAsync({
              organizationCode,
              data: {
                name: formData.name,
                description: formData.description,
                storeId: selectedStoreId || '',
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
                  formData.schedules && formData.schedules.length > 0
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
          isLoading={false}
          isPending={createCourseMutation.isPending}
          error={createCourseMutation.error as unknown as Error}
          fields={fields}
        />
      </div>
    </EmployeeLayout>
  );
}
