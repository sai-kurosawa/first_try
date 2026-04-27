'use client';

import { useMemo, useEffect } from 'react';
import {
  useReservationControllerFindOne,
  useReservationControllerUpdate,
  useReservationControllerRemove,
  getReservationControllerFindAllQueryKey,
  getReservationControllerFindOneQueryKey,
} from '@/api/generated/reservations/reservations';
import { useCourseControllerFindOne } from '@/api/generated/courses/courses';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  reservationUpdateSchema,
  reservationUpdateFields,
  ReservationUpdateFormData,
} from '@/lib/reservation-utils';
import { ReservationFormFieldsEditor } from '@/components/reservations/ReservationFormFieldsEditor';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { getAdminPath } from '@/lib/routes';

export default function EditReservationPage() {
  const { organizationCode, id } = useAdminParams();
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data, isLoading, error } = useReservationControllerFindOne(organizationCode, id);

  // コース情報を取得
  const { data: course } = useCourseControllerFindOne(organizationCode, data?.courseId || '', {
    query: {
      enabled: !!data?.courseId,
    },
  });

  const updateReservationMutation = useReservationControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getReservationControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getReservationControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteReservationMutation = useReservationControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getReservationControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/reservations`);
      },
    },
  });

  const defaultValues: ReservationUpdateFormData | undefined = useMemo(() => {
    if (!data) return undefined;

    // selectedOptionsをcustomField_形式に変換
    const customFieldValues: Record<string, unknown> = {};
    if (data.selectedOptions && course?.reservationFormFields) {
      course.reservationFormFields.forEach((formField, index) => {
        const fieldKey = `customField_${index}`;
        // まずcustomField_形式で探す
        let value = data.selectedOptions?.[fieldKey];
        // 次にlabelをキーにして探す
        if (value === undefined && data.selectedOptions?.[formField.label] !== undefined) {
          value = data.selectedOptions[formField.label];
        }
        if (value !== undefined && value !== null) {
          customFieldValues[fieldKey] = value;
        }
      });
    }

    return {
      name: data.name || '',
      email: data.email || '',
      phone: data.phone || '',
      nameKana: data.nameKana || '',
      gender: data.gender || '',
      birthDate: data.birthDate ? new Date(data.birthDate) : null,
      age: data.age ?? null,
      notes: data.notes || '',
      referralSource: data.referralSource || '',
      referralSourceOther: data.referralSourceOther || '',
      purpose: data.purpose || '',
      purposeOther: data.purposeOther || '',
      isOptIn: data.isOptIn ?? false,
      participantCount: data.participantCount,
      status: data.status as 'NEW' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW' | undefined,
      selectedOptions:
        Object.keys(customFieldValues).length > 0 ? JSON.stringify(customFieldValues, null, 2) : '',
      ...customFieldValues,
    } as any; // customField_*を追加するためanyにキャスト
  }, [data, course?.reservationFormFields]);

  // フィールドを動的に生成（selectedOptionsをカスタムレンダリング）
  const fields = useMemo(() => {
    const baseFields = reservationUpdateFields.filter((f) => f.name !== 'selectedOptions');

    // selectedOptionsフィールドをカスタムレンダリング
    const selectedOptionsField = {
      name: 'selectedOptions' as const,
      label: '選択オプション',
      type: 'textarea' as const,
      render: ({ field, form }: any) => {
        if (!course?.reservationFormFields || course.reservationFormFields.length === 0) {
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
            reservationFormFields={course.reservationFormFields}
            selectedOptions={data?.selectedOptions}
          />
        );
      },
    };

    return [...baseFields, selectedOptionsField];
  }, [course?.reservationFormFields, data?.selectedOptions]);

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="予約"
        resourceName="reservations"
        data={data}
        schema={reservationUpdateSchema}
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

          await updateReservationMutation.mutateAsync({
            organizationCode,
            id,
            data: {
              name: formData.name || undefined,
              email: formData.email || undefined,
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
              status: formData.status,
              selectedOptions,
            },
          });
        }}
        onDelete={async () => {
          await deleteReservationMutation.mutateAsync({ organizationCode, id });
        }}
        isLoading={isLoading}
        isPending={updateReservationMutation.isPending || deleteReservationMutation.isPending}
        error={
          (error as Error | null | undefined) ??
          (updateReservationMutation.error as Error | null | undefined) ??
          (deleteReservationMutation.error as Error | null | undefined) ??
          null
        }
        fields={fields}
      />
    </EmployeeLayout>
  );
}
