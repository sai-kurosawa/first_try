'use client';

import { useState, useMemo } from 'react';
import {
  useReservationControllerCreate,
  getReservationControllerFindAllQueryKey,
} from '@/api/generated/reservations/reservations';
import { useSessionControllerFindAll } from '@/api/generated/sessions/sessions';
import {
  useCourseControllerFindAll,
  useCourseControllerFindOne,
} from '@/api/generated/courses/courses';
import { useRouter } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  reservationCreateSchema,
  reservationCreateFields,
  ReservationCreateFormData,
} from '@/lib/reservation-utils';
import { ReservationFormFieldsEditor } from '@/components/reservations/ReservationFormFieldsEditor';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/common/Select';
import { cn } from '@/lib/utils';

const formatDate = (date: Date | string) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Tokyo',
  });
};

const formatTime = (date: Date | string) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Tokyo',
  });
};

export default function NewReservationPage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { selectedStoreId } = useSelectedStoreStore();
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');

  const { data: coursesResponse } = useCourseControllerFindAll(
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

  const { data: sessionsResponse } = useSessionControllerFindAll(
    organizationCode,
    {
      limit: 1000,
      storeId: selectedStoreId || '',
      courseId: selectedCourseId || undefined,
    },
    {
      query: {
        enabled: !!selectedStoreId && !!selectedCourseId,
      },
    },
  );

  const courses = coursesResponse?.items ?? [];
  const sessions = sessionsResponse?.items ?? [];

  // 選択されたコースの詳細情報を取得
  const { data: selectedCourse } = useCourseControllerFindOne(organizationCode, selectedCourseId, {
    query: {
      enabled: !!selectedCourseId,
    },
  });

  const createReservationMutation = useReservationControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getReservationControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/reservations`);
      },
    },
  });

  const defaultValues = useMemo<ReservationCreateFormData>(
    () => ({
      sessionId: '',
      name: '',
      email: '',
      phone: '',
      nameKana: '',
      gender: '',
      birthDate: null,
      age: null,
      notes: '',
      referralSource: '',
      referralSourceOther: '',
      purpose: '',
      purposeOther: '',
      isOptIn: false,
      courseId: '',
      participantCount: 1,
      selectedOptions: '',
    }),
    [],
  );

  const courseOptions = courses?.map((c) => ({ value: c.id, label: c.name })) ?? [];

  const sessionOptions = useMemo(() => {
    return [...sessions]
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
      .map((s) => ({
        value: s.id,
        label: `${formatDate(s.startAt)} ${formatTime(s.startAt)}-${formatTime(s.endAt)}`,
      }));
  }, [sessions]);

  const fields = useMemo(() => {
    const baseFields = reservationCreateFields.filter((f) => f.name !== 'selectedOptions');

    // selectedOptionsフィールドをカスタムレンダリング
    const selectedOptionsField = {
      name: 'selectedOptions' as const,
      label: '選択オプション',
      type: 'textarea' as const,
      render: ({ field, form }: any) => {
        if (
          !selectedCourse?.reservationFormFields ||
          selectedCourse.reservationFormFields.length === 0
        ) {
          return (
            <div className="text-sm text-gray-500">
              このメニューには追加の入力項目が設定されていません
            </div>
          );
        }
        return (
          <ReservationFormFieldsEditor
            field={field}
            form={form}
            reservationFormFields={selectedCourse.reservationFormFields}
            selectedOptions={{}}
          />
        );
      },
    };

    return baseFields
      .map((f) => {
        if (f.name === 'sessionId') {
          return { ...f, options: sessionOptions };
        }
        if (f.name === 'courseId') {
          return {
            ...f,
            options: courseOptions,
            render: ({ field, fieldState, form }: any) => {
              const currentValue = field.value ? String(field.value) : '';

              return (
                <Select
                  key={`courseId-select-${currentValue}-${courseOptions.length}`}
                  value={currentValue || undefined}
                  onValueChange={(v) => {
                    const newCourseId = v || '';
                    field.onChange(newCourseId);
                    setSelectedCourseId(newCourseId);
                    // courseIdが変更されたらsessionIdをリセット
                    form.setValue('sessionId', '', { shouldDirty: true });
                    // selectedOptionsもリセット
                    form.setValue('selectedOptions', '', { shouldDirty: true });
                  }}
                  disabled={createReservationMutation.isPending}
                >
                  <SelectTrigger
                    className={cn('mt-1', fieldState?.error && 'border-red-500 focus:ring-red-500')}
                  >
                    <SelectValue placeholder="メニューを選択" />
                  </SelectTrigger>
                  <SelectContent>
                    {courseOptions
                      .filter((o) => o.value !== '' && o.value != null)
                      .map((opt) => (
                        <SelectItem key={String(opt.value)} value={String(opt.value)}>
                          {opt.label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              );
            },
          };
        }
        return f;
      })
      .concat(selectedOptionsField);
  }, [sessionOptions, courseOptions, selectedCourse?.reservationFormFields, selectedCourseId]);

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="予約"
        resourceName="reservations"
        schema={reservationCreateSchema}
        defaultValues={defaultValues}
        onSubmit={async (formData) => {
          let selectedOptions: Record<string, unknown> | undefined;
          if (formData.selectedOptions && formData.selectedOptions.trim()) {
            try {
              selectedOptions = JSON.parse(formData.selectedOptions);
            } catch (e) {
              throw new Error('選択オプションは有効なJSON形式で入力してください');
            }
          }

          await createReservationMutation.mutateAsync({
            organizationCode,
            data: {
              sessionId: formData.sessionId,
              name: formData.name,
              email: formData.email,
              phone: formData.phone || undefined,
              nameKana: formData.nameKana || undefined,
              gender: formData.gender || undefined,
              birthDate:
                formData.birthDate instanceof Date
                  ? formData.birthDate.toISOString().split('T')[0]
                  : undefined,
              age: formData.age != null ? Number(formData.age) : undefined,
              notes: formData.notes || undefined,
              referralSource: formData.referralSource || undefined,
              referralSourceOther: formData.referralSourceOther || undefined,
              purpose: formData.purpose || undefined,
              purposeOther: formData.purposeOther || undefined,
              isOptIn: formData.isOptIn,
              participantCount: formData.participantCount,
              selectedOptions,
            },
          });
        }}
        isLoading={false}
        isPending={createReservationMutation.isPending}
        error={createReservationMutation.error as unknown as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
