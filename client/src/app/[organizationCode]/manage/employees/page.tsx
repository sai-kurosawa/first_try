'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import {
  MasterSearchList,
  Column,
  DetailSectionConfig,
} from '@/components/common/MasterSearchList';
import { DetailListItem } from '@/components/common/DetailList';
import {
  useEmployeeControllerFindAll,
  useEmployeeControllerRemove,
  getEmployeeControllerFindAllQueryKey,
  useEmployeeControllerFindOne,
} from '@/api/generated/employees/employees';
import { EmployeeResponseDto as Employee } from '@/api/model';
import { useStoreControllerFindAll } from '@/api/generated/stores/stores';
import { useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck } from 'lucide-react';
import { formatUTCDateTimeToJST } from '@/lib/timezone-utils';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { getAdminPath } from '@/lib/routes';

export default function EmployeesPage() {
  const params = useParams();
  const router = useRouter();
  const organizationCode = params.organizationCode as string;
  const queryClient = useQueryClient();
  const { user, isMounted } = useAdminAuth();

  const { data: currentEmployeeData } = useEmployeeControllerFindOne(
    organizationCode,
    user?.employeeId || '',
    { query: { enabled: !!user?.employeeId && isMounted } },
  );

  useEffect(() => {
    if (!isMounted || !user) return;
    if (currentEmployeeData && !currentEmployeeData.isOwner) {
      router.replace(getAdminPath(organizationCode));
    }
  }, [isMounted, user, currentEmployeeData, organizationCode, router]);

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [query, setQuery] = useState('');
  const limit = 20;

  const {
    data: employeesResponse,
    isLoading,
    error,
  } = useEmployeeControllerFindAll(organizationCode, {
    page,
    limit,
    sort,
    order,
    q: query,
  });

  const { data: storesResponse } = useStoreControllerFindAll(organizationCode, {
    limit: 1000,
  });
  const employees = employeesResponse?.items ?? [];
  const totalItems = employeesResponse?.total ?? 0;

  const deleteEmployeeMutation = useEmployeeControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindAllQueryKey(organizationCode),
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

  const storeMap = useMemo(() => {
    const stores = storesResponse?.items ?? [];
    return stores.reduce(
      (acc, store) => {
        acc[store.id] = store.name;
        return acc;
      },
      {} as Record<string, string>,
    );
  }, [storesResponse?.items]);

  const getStoreNames = (storeIds: string[]) => {
    if (!storeIds || storeIds.length === 0) return '-';
    return storeIds.map((id) => storeMap[id] || id).join(', ');
  };

  const columns: Column<Employee>[] = [
    {
      header: '氏名',
      accessorKey: 'name',
      sortKey: 'name',
      className: 'min-w-[160px]',
    },
    {
      header: 'メールアドレス',
      accessorKey: 'email',
      sortKey: 'email',
      className: 'min-w-[200px]',
    },
    {
      header: '権限',
      accessorKey: 'isOwner',
      render: (employee) =>
        employee.isOwner ? (
          <Badge variant="default" className="gap-1">
            <ShieldCheck className="w-3 h-3" />
            オーナー
          </Badge>
        ) : (
          <Badge variant="outline">スタッフ</Badge>
        ),
      csvValue: (employee) => (employee.isOwner ? 'オーナー' : 'スタッフ'),
      className: 'w-32',
    },
    {
      header: '所属店舗',
      accessorKey: 'storeIds',
      render: (employee) => getStoreNames(employee.storeIds),
      csvValue: (employee) => getStoreNames(employee.storeIds),
      className: 'min-w-[150px]',
    },
    {
      header: '更新日',
      accessorKey: 'updatedAt',
      sortKey: 'updatedAt',
      render: (category) => formatUTCDateTimeToJST(category.updatedAt),
    },
  ];

  if (isMounted && currentEmployeeData && !currentEmployeeData.isOwner) {
    return null;
  }

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="スタッフ"
        resourceName="employees"
        data={employees}
        isLoading={isLoading}
        error={error as Error}
        onDelete={async (employee) => {
          await deleteEmployeeMutation.mutateAsync({ organizationCode, id: employee.id });
        }}
        columns={columns}
        searchPlaceholder="氏名・メールアドレスで検索..."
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
