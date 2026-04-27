'use client';

import { useState, useCallback } from 'react';
import {
  useHolidayControllerFindAll,
  useHolidayControllerRemove,
  getHolidayControllerFindAllQueryKey,
} from '@/api/generated/holidays/holidays';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { HolidayResponseDto } from '@/api/model';
import { MasterSearchList, Column } from '@/components/common/MasterSearchList';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { formatUTCDateTimeToJST, formatUTCDateToJST } from '@/lib/timezone-utils';

export default function HolidaysPage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('date');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [query, setQuery] = useState('');
  const limit = 20;

  const onPageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const onSortChange = useCallback((k: string, o: 'asc' | 'desc') => {
    setSort(k);
    setOrder(o);
    setPage(1);
  }, []);

  const onSearchChange = useCallback((q: string) => {
    setQuery(q);
    setPage(1);
  }, []);

  const {
    data: holidaysResponse,
    isLoading: holidaysLoading,
    error: holidaysError,
  } = useHolidayControllerFindAll(
    organizationCode,
    {
      page,
      limit,
      sort,
      order: order as any,
      q: query,
      storeId: selectedStoreId || '',
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );
  const holidays = holidaysResponse?.items ?? [];
  const totalItems = holidaysResponse?.total ?? 0;

  const deleteHolidayMutation = useHolidayControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getHolidayControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const columns: Column<HolidayResponseDto>[] = [
    {
      header: '祝日名',
      accessorKey: 'name',
      sortKey: 'name',
      render: (holiday) => holiday.name,
    },
    {
      header: '日付',
      accessorKey: 'date',
      sortKey: 'date',
      render: (holiday) =>
        holiday.date
          ? formatUTCDateToJST(new Date(holiday.date as unknown as string).toISOString())
          : '-',
    },
    {
      header: '更新日',
      accessorKey: 'updatedAt',
      sortKey: 'updatedAt',
      render: (holiday) => formatUTCDateTimeToJST(holiday.updatedAt),
    },
  ];

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="祝日"
        resourceName="holidays"
        data={holidays}
        columns={columns}
        isLoading={holidaysLoading}
        error={holidaysError as Error}
        onDelete={async (holiday) => {
          await deleteHolidayMutation.mutateAsync({ organizationCode, id: holiday.id });
        }}
        isServerSide={true}
        totalItems={totalItems}
        currentPage={page}
        onPageChange={onPageChange}
        itemsPerPage={limit}
        onSortChange={onSortChange}
        onSearchChange={onSearchChange}
      />
    </EmployeeLayout>
  );
}
