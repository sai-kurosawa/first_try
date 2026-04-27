'use client';

import { useMemo } from 'react';
import {
  useScheduleControllerUpdate,
  useScheduleControllerRemove,
  getScheduleControllerFindAllQueryKey,
  getScheduleControllerFindOneQueryKey,
} from '@/api/generated/schedules/schedules';
import { useCourseControllerFindAll } from '@/api/generated/courses/courses';
import { useRouter, useParams } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  scheduleUpdateSchema,
  scheduleUpdateFields,
  ScheduleUpdateFormData,
} from '@/lib/schedule-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useSchedule } from '@/hooks/useSchedules';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

const toDate = (iso?: string): Date | null => {
  if (!iso) return null;
  try {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return null;
    return date;
  } catch {
    return null;
  }
};
const toTime = (time?: string) => time || '';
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
const parseRecurrence = (
  pattern?: string,
): {
  recurrencePattern: ScheduleUpdateFormData['recurrencePattern'];
  recurrenceWeekdays: ScheduleUpdateFormData['recurrenceWeekdays'];
} => {
  if (!pattern) return { recurrencePattern: 'none', recurrenceWeekdays: [] };
  const [kind, days] = pattern.split(':');
  if (kind === 'weekly' || kind === 'biweekly') {
    return {
      recurrencePattern: kind,
      recurrenceWeekdays: (days
        ? days.split(',')
        : []) as ScheduleUpdateFormData['recurrenceWeekdays'],
    };
  }
  if (kind === 'daily' || kind === 'monthly') {
    return { recurrencePattern: kind, recurrenceWeekdays: [] };
  }
  return { recurrencePattern: 'none', recurrenceWeekdays: [] };
};
const buildRecurrencePattern = (pattern: string, weekdays?: string[]) => {
  if (!pattern || pattern === 'none') return '';
  if ((pattern === 'weekly' || pattern === 'biweekly') && weekdays?.length) {
    return `${pattern}:${weekdays.join(',')}`;
  }
  return pattern;
};

export default function EditSchedulePage() {
  const { organizationCode } = useAdminParams();
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: schedule, isLoading, error } = useSchedule(organizationCode, id);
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
  const allCourses = coursesResponse?.items ?? [];
  // 選択中の店舗のメニューのみをフィルタリング（既存のスケジュールのメニューも含める）
  const courses = useMemo(() => {
    if (!selectedStoreId) return allCourses;
    return allCourses.filter(
      (course) => course.storeId === selectedStoreId || course.id === schedule?.courseId,
    );
  }, [allCourses, selectedStoreId, schedule?.courseId]);

  const updateScheduleMutation = useScheduleControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteScheduleMutation = useScheduleControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/schedules`);
      },
    },
  });

  const courseOptions = useMemo(() => {
    const options =
      courses?.map((c) => ({
        value: c.id,
        label: c.name || c.id,
      })) ?? [];
    if (schedule?.courseId && !options.find((o) => o.value === schedule.courseId)) {
      options.push({
        value: schedule.courseId,
        label: `不明なメニュー (${schedule.courseId})`,
      });
    }
    return options;
  }, [courses, schedule?.courseId]);

  const defaultValues: ScheduleUpdateFormData | undefined = schedule
    ? {
        courseId: schedule.courseId || '',
        startTime: toTime(schedule.startTime),
        endTime: toTime(schedule.endTime),
        recurrencePattern: parseRecurrence(schedule.recurrencePattern).recurrencePattern,
        recurrenceWeekdays: parseRecurrence(schedule.recurrencePattern).recurrenceWeekdays ?? [],
        recurrenceStartAt: toDate(schedule.recurrenceStartAt) ?? null,
        recurrenceEndAt: toDate(schedule.recurrenceEndAt) ?? null,
        recurrenceCount: schedule.recurrenceCount ?? undefined,
        exceptionDates: schedule.exceptionDates ?? '',
      }
    : {
        courseId: '',
        startTime: '',
        endTime: '',
        recurrencePattern: 'none' as const,
        recurrenceWeekdays: [],
        recurrenceStartAt: null,
        recurrenceEndAt: null,
        recurrenceCount: undefined,
        exceptionDates: '',
      };

  const fields = useMemo(
    () =>
      scheduleUpdateFields.map((f) =>
        f.name === 'courseId'
          ? {
              ...f,
              options: courseOptions,
              disabled: true,
            }
          : f,
      ),
    [courseOptions],
  );

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="メニュースケジュール"
        resourceName="schedules"
        itemNameColumn="id"
        data={schedule}
        schema={scheduleUpdateSchema}
        defaultValues={defaultValues}
        onSubmit={async (formData) => {
          await updateScheduleMutation.mutateAsync({
            organizationCode,
            id,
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
        onDelete={async () => {
          await deleteScheduleMutation.mutateAsync({ organizationCode, id });
        }}
        onCancel={() => router.push(`${getAdminPath(organizationCode)}/schedules`)}
        isLoading={isLoading}
        isPending={updateScheduleMutation.isPending || deleteScheduleMutation.isPending}
        error={error as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
