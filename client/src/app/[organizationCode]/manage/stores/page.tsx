'use client';

import { useState, useCallback, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MapPin, Phone, Clock, Mail, Palette } from 'lucide-react';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import {
  MasterSearchList,
  Column,
  DetailSectionConfig,
} from '@/components/common/MasterSearchList';
import { DetailListItem } from '@/components/common/DetailList';
import {
  useStoreControllerFindAll,
  useStoreControllerRemove,
  getStoreControllerFindAllQueryKey,
} from '@/api/generated/stores/stores';
import { useEmployeeControllerFindOne } from '@/api/generated/employees/employees';
import { StoreResponseDto as Store, StoreResponseDtoHours } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { getAdminPath } from '@/lib/routes';

export default function StoresPage() {
  const params = useParams();
  const router = useRouter();
  const organizationCode = params.organizationCode as string;
  const queryClient = useQueryClient();
  const { user, isMounted } = useAdminAuth();

  const { data: employeeData } = useEmployeeControllerFindOne(
    organizationCode,
    user?.employeeId || '',
    { query: { enabled: !!user?.employeeId && isMounted } },
  );

  useEffect(() => {
    if (!isMounted || !user) return;
    if (employeeData && !employeeData.isOwner) {
      router.replace(getAdminPath(organizationCode));
    }
  }, [isMounted, user, employeeData, organizationCode, router]);

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [query, setQuery] = useState('');
  const limit = 20;

  const {
    data: storesResponse,
    isLoading,
    error,
  } = useStoreControllerFindAll(organizationCode, {
    page,
    limit,
    sort,
    order,
    q: query,
  });

  const stores = storesResponse?.items ?? [];
  const totalItems = storesResponse?.total ?? 0;

  const deleteStoreMutation = useStoreControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const onPageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const onSortChange = useCallback((key: string, newOrder: 'asc' | 'desc') => {
    setSort(key);
    setOrder(newOrder);
    setPage(1);
  }, []);

  const onSearchChange = useCallback((newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  }, []);

  const columns: Column<Store>[] = [
    {
      header: '店舗コード',
      accessorKey: 'code',
      sortKey: 'code',
      className: 'w-32',
    },
    {
      header: '店舗名',
      accessorKey: 'name',
      sortKey: 'name',
      className: 'min-w-[150px]',
    },
    {
      header: '電話番号',
      accessorKey: 'phone',
      className: 'w-36',
      render: (store) => store.phone as unknown as string,
    },
    {
      header: 'ステータス',
      accessorKey: 'isActive',
      sortKey: 'isActive',
      className: 'w-28',
    },
  ];

  if (isMounted && employeeData && !employeeData.isOwner) {
    return null;
  }

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="店舗"
        resourceName="stores"
        data={stores}
        isLoading={isLoading}
        error={error as Error}
        onDelete={async (store) => {
          await deleteStoreMutation.mutateAsync({ organizationCode, id: store.id });
        }}
        columns={columns}
        searchPlaceholder="店舗名、コードなどで検索..."
        itemNameColumn="name"
        isServerSide={true}
        totalItems={totalItems}
        currentPage={page}
        onPageChange={onPageChange}
        onSortChange={onSortChange}
        onSearchChange={onSearchChange}
      />
    </EmployeeLayout>
  );
}
