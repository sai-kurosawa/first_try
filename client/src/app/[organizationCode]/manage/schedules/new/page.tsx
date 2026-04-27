'use client';

import { useMemo } from 'react';
import {
  useScheduleControllerCreate,
  getScheduleControllerFindAllQueryKey,
} from '@/api/generated/schedules/schedules';
import { useCourseControllerFindAll } from '@/api/generated/courses/courses';
import { useRouter } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  scheduleCreateSchema,
  scheduleCreateFields,
  ScheduleCreateFormData,
} from '@/lib/schedule-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

const toUndefined = (value: unknown) => (value === '' ? undefined : value);
const toUndefinedNumber = (value: unknown) =>
  value === '' || value === null || value === undefined ? undefined : Number(value);
// DateオブジェクトをISO形式の日時文字列に変換（00:00:00で設定）
const dateToISOString = (date?: Date | null) => {
  if (!date) return undefined;
  try {
    // 日付部分のみを使用して00:00:00に設定
    const dateObj = new Date(date);
    dateObj.setHours(0, 0, 0, 0);
    return dateObj.toISOString();
  } catch {
    return undefined;
  }
};
const buildRecurrencePattern = (pattern: string, weekdays?: string[]) => {
  if (!pattern || pattern === 'none') return undefined;
  if ((pattern === 'weekly' || pattern === 'biweekly') && weekdays?.length) {
    return `${pattern}:${weekdays.join(',')}`;
  }
  return pattern;
};

export default function NewSchedulePage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { selectedStoreId } = useSelectedStoreStore();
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
  const courses = coursesResponse?.items ?? [];

  const createScheduleMutation = useScheduleControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/schedules`);
      },
    },
  });

  const defaultValues = useMemo<ScheduleCreateFormData>(
    () => ({
      courseId: '',
      startTime: '',
      endTime: '',
      capacity: 1,
      recurrencePattern: 'none',
      recurrenceWeekdays: [],
      recurrenceStartAt: null,
      recurrenceEndAt: null,
      recurrenceCount: undefined,
      exceptionDates: '',
    }),
    [],
  );

  const courseOptions =
    courses?.map((c) => ({
      value: c.id,
      label: c.name || c.id,
    })) ?? [];

  const fields = scheduleCreateFields.map((f) =>
    f.name === 'courseId'
      ? {
          ...f,
          options: courseOptions,
        }
      : f,
  );

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="メニュースケジュール"
        resourceName="schedules"
        schema={scheduleCreateSchema}
        defaultValues={defaultValues}
        onSubmit={async (formData) => {
          await createScheduleMutation.mutateAsync({
            organizationCode,
            data: {
              courseId: formData.courseId,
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
            },
          });
        }}
        isLoading={false}
        isPending={createScheduleMutation.isPending}
        error={createScheduleMutation.error as unknown as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
