'use client';

import { useMemo } from 'react';
import {
  useSessionControllerUpdate,
  useSessionControllerRemove,
  getSessionControllerFindAllQueryKey,
  getSessionControllerFindOneQueryKey,
} from '@/api/generated/sessions/sessions';
import { useScheduleControllerFindAll } from '@/api/generated/schedules/schedules';
import { useRouter, useParams } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  sessionUpdateSchema,
  sessionUpdateFields,
  SessionUpdateFormData,
} from '@/lib/session-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useSession } from '@/hooks/useSessions';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';
import {
  splitUTCDateTimeToDate,
  splitUTCDateTime,
  combineDateTimeToUTC,
} from '@/lib/timezone-utils';

export default function EditSessionPage() {
  const { organizationCode } = useAdminParams();
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: session, isLoading, error } = useSession(organizationCode, id);
  const { selectedStoreId } = useSelectedStoreStore();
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

  const updateSessionMutation = useSessionControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteSessionMutation = useSessionControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/sessions`);
      },
    },
  });

  const scheduleOptions = useMemo(() => {
    const options =
      schedules?.map((s) => ({
        value: s.id,
        label: s.courseName ? `${s.courseName} (${s.id})` : s.id,
      })) ?? [];
    if (session?.scheduleId && !options.find((o) => o.value === session.scheduleId)) {
      options.push({
        value: session.scheduleId,
        label: `不明なメニュースケジュール (${session.scheduleId})`,
      });
    }
    return options;
  }, [schedules, session?.scheduleId]);

  const defaultValues = session
    ? (() => {
        const startDateTime = splitUTCDateTimeToDate(session.startAt);
        const endDateTime = splitUTCDateTime(session.endAt);
        return {
          scheduleId: session.scheduleId || '',
          date: startDateTime?.date || null,
          startTime: startDateTime?.time || '',
          endTime: endDateTime?.time || '',
          isActive: session.isActive,
        } as SessionUpdateFormData;
      })()
    : undefined;

  const fields = useMemo(
    () =>
      [
        {
          name: 'scheduleId',
          label: 'メニュースケジュール',
          type: 'select',
          placeholder: 'メニュースケジュールを選択',
          options: scheduleOptions,
          render: undefined,
          disabled: true,
        },
        ...sessionUpdateFields,
      ] as any,
    [scheduleOptions],
  );

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="クラス枠"
        resourceName="sessions"
        itemNameColumn="id"
        data={session}
        schema={sessionUpdateSchema}
        defaultValues={defaultValues}
        onSubmit={async (formData) => {
          await updateSessionMutation.mutateAsync({
            organizationCode,
            id,
            data: {
              startAt:
                formData.date && formData.startTime
                  ? combineDateTimeToUTC(formData.date, formData.startTime)
                  : undefined,
              endAt:
                formData.date && formData.endTime
                  ? combineDateTimeToUTC(formData.date, formData.endTime)
                  : undefined,
              isActive: formData.isActive,
            },
          });
        }}
        onDelete={async () => {
          await deleteSessionMutation.mutateAsync({ organizationCode, id });
        }}
        onCancel={() => router.push(`${getAdminPath(organizationCode)}/sessions`)}
        isLoading={isLoading}
        isPending={updateSessionMutation.isPending || deleteSessionMutation.isPending}
        error={error as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
