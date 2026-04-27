'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  useHolidayControllerCreate,
  useHolidayControllerFindOne,
  getHolidayControllerFindAllQueryKey,
} from '@/api/generated/holidays/holidays';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { holidaySchema, holidayFields } from '@/lib/holiday-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

export default function NewHolidayPage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();
  const searchParams = useSearchParams();
  const duplicateFromId = searchParams.get('duplicateFrom');

  // 複製元のデータを取得
  const { data: duplicateData } = useHolidayControllerFindOne(
    organizationCode,
    duplicateFromId || '',
    {
      query: {
        enabled: !!duplicateFromId,
      },
    },
  );

  const createHolidayMutation = useHolidayControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getHolidayControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const fields = holidayFields.filter((f) => f.name !== 'storeId');

  const defaultValues = useMemo(() => {
    if (duplicateData) {
      // 複製データがある場合はそれを使用
      return {
        name: duplicateData.name || '',
        storeId: duplicateData.storeId || selectedStoreId || '',
        date:
          duplicateData.date && !isNaN(new Date(duplicateData.date as unknown as string).getTime())
            ? new Date(duplicateData.date as unknown as string)
            : new Date(),
      };
    }
    // 通常の新規作成
    return {
      name: '',
      storeId: selectedStoreId || '',
      date: new Date(),
    };
  }, [duplicateData, selectedStoreId]);

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="祝日"
        resourceName="holidays"
        schema={holidaySchema}
        defaultValues={defaultValues}
        onSubmit={async (data) => {
          if (!selectedStoreId) {
            throw new Error('店舗が選択されていません');
          }
          // 日付をISO文字列に変換（categoryと同じ方式）
          await createHolidayMutation.mutateAsync({
            organizationCode,
            data: {
              name: data.name,
              storeId: selectedStoreId,
              date: data.date.toISOString(),
            },
          });
        }}
        isPending={createHolidayMutation.isPending}
        error={createHolidayMutation.error as unknown as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
