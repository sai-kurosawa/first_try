'use client';

import { useState, useMemo } from 'react';
import type { ControllerRenderProps, Path, UseFormReturn } from 'react-hook-form';
import {
  useSessionControllerCreate,
  getSessionControllerFindAllQueryKey,
} from '@/api/generated/sessions/sessions';
import { useScheduleControllerFindAll } from '@/api/generated/schedules/schedules';
import { useCourseControllerFindAll } from '@/api/generated/courses/courses';
import { useRouter } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/common/Select';
import {
  sessionCreateSchema,
  sessionCreateFields,
  SessionCreateFormData,
} from '@/lib/session-utils';
import { formatRecurrenceLabel } from '@/lib/schedule-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { combineDateTimeToUTC } from '@/lib/timezone-utils';
import { cn } from '@/lib/utils';

export default function NewSessionPage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { selectedStoreId } = useSelectedStoreStore();
  const [selectedCourseId, setSelectedCourseId] = useState('');

  const { data: coursesResponse } = useCourseControllerFindAll(
    organizationCode,
    { limit: 1000, storeId: selectedStoreId || '' },
    { query: { enabled: !!selectedStoreId } },
  );
  const courses = coursesResponse?.items ?? [];

  const { data: schedulesResponse } = useScheduleControllerFindAll(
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
  const schedules = schedulesResponse?.items ?? [];

  const createSessionMutation = useSessionControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/sessions`);
      },
    },
  });

  const defaultValues = useMemo<SessionCreateFormData>(
    () => ({
      courseId: '',
      scheduleId: '',
      date: undefined as any,
      startTime: '',
      endTime: '',
      capacity: 1,
      isActive: true,
    }),
    [],
  );

  const courseOptions = courses?.map((c) => ({ value: c.id, label: c.name })) ?? [];

  const scheduleOptions = selectedCourseId
    ? schedules
        .filter((s) => s.courseId === selectedCourseId)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
        .map((s) => ({
          value: s.id,
          label: `${s.courseName} ${s.startTime}-${s.endTime}（繰り返し: ${formatRecurrenceLabel(s.recurrencePattern)}）`,
        }))
    : [];

  const fields = sessionCreateFields.map((f) => {
    if (f.name === 'courseId') {
      return {
        ...f,
        options: courseOptions,
        render: ({
          field,
          fieldState,
          form,
        }: {
          field: ControllerRenderProps<SessionCreateFormData, Path<SessionCreateFormData>>;
          fieldState?: { error?: { message?: string } };
          form?: UseFormReturn<SessionCreateFormData>;
        }) => (
          <Select
            value={String(field.value ?? '')}
            onValueChange={(v) => {
              const val = v ?? '';
              field.onChange(val);
              form?.setValue('scheduleId', '');
              setSelectedCourseId(val);
            }}
            disabled={createSessionMutation.isPending}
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
        ),
      };
    }
    if (f.name === 'scheduleId') {
      return {
        ...f,
        options: scheduleOptions,
        disabled: !selectedCourseId,
      };
    }
    return f;
  });

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="クラス枠"
        resourceName="sessions"
        schema={sessionCreateSchema}
        defaultValues={defaultValues}
        onSubmit={async (formData) => {
          await createSessionMutation.mutateAsync({
            organizationCode,
            data: {
              scheduleId: formData.scheduleId,
              startAt: combineDateTimeToUTC(formData.date, formData.startTime),
              endAt: combineDateTimeToUTC(formData.date, formData.endTime),
              isActive: formData.isActive,
            },
          });
        }}
        isLoading={false}
        isPending={createSessionMutation.isPending}
        error={createSessionMutation.error as unknown as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
