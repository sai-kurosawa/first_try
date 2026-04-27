'use client';

import { useMemo } from 'react';
import {
  useHolidayControllerFindOne,
  useHolidayControllerUpdate,
  useHolidayControllerRemove,
  getHolidayControllerFindAllQueryKey,
  getHolidayControllerFindOneQueryKey,
} from '@/api/generated/holidays/holidays';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { holidaySchema, holidayFields } from '@/lib/holiday-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';

export default function HolidayDetailPage() {
  const { organizationCode, id } = useAdminParams();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useHolidayControllerFindOne(organizationCode, id);

  const updateHolidayMutation = useHolidayControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getHolidayControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getHolidayControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteHolidayMutation = useHolidayControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getHolidayControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const defaultValues = useMemo(() => {
    if (!data) return undefined;
    return {
      name: data.name || '',
      storeId: data.storeId || '',
      date:
        data.date && !isNaN(new Date(data.date as unknown as string).getTime())
          ? new Date(data.date as unknown as string)
          : new Date(),
    };
  }, [data]);

  const isDataReady = !!(data && defaultValues);

  const fields = useMemo(() => holidayFields.filter((f) => f.name !== 'storeId'), []);

  if (isLoading || !isDataReady) {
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
      <MasterEdit
        itemName="祝日"
        resourceName="holidays"
        data={data}
        schema={holidaySchema}
        defaultValues={defaultValues}
        showDuplicateButton={true}
        onSubmit={async (formData) => {
          // 日付をISO文字列に変換（categoryと同じ方式）
          await updateHolidayMutation.mutateAsync({
            organizationCode,
            id,
            data: {
              name: formData.name,
              date: formData.date.toISOString(),
            },
          });
        }}
        onDelete={async () => {
          await deleteHolidayMutation.mutateAsync({ organizationCode, id });
        }}
        isPending={updateHolidayMutation.isPending || deleteHolidayMutation.isPending}
        error={
          (error || updateHolidayMutation.error || deleteHolidayMutation.error) as unknown as Error
        }
        fields={fields}
      />
    </EmployeeLayout>
  );
}
