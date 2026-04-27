'use client';

import { useState, useCallback } from 'react';
import {
  useCategoryControllerFindAll,
  useCategoryControllerRemove,
  getCategoryControllerFindAllQueryKey,
} from '@/api/generated/categories/categories';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { CategoryResponseDto } from '@/api/model';
import { MasterSearchList, Column } from '@/components/common/MasterSearchList';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { formatUTCDateTimeToJST, formatUTCDateToJST } from '@/lib/timezone-utils';

export default function CategoriesPage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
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
    data: categoriesResponse,
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useCategoryControllerFindAll(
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
  const categories = categoriesResponse?.items ?? [];
  const totalItems = categoriesResponse?.total ?? 0;

  const deleteCategoryMutation = useCategoryControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const columns: Column<CategoryResponseDto>[] = [
    {
      header: 'メニューカテゴリ名',
      accessorKey: 'name',
      sortKey: 'name',
      render: (category) => category.name,
    },
    {
      header: '有効期限開始',
      accessorKey: 'validStartAt',
      sortKey: 'validStartAt',
      render: (category) =>
        category.validStartAt
          ? new Date(category.validStartAt as unknown as string).toLocaleDateString('ja-JP')
          : '-',
    },
    {
      header: '有効期限終了',
      accessorKey: 'validEndAt',
      sortKey: 'validEndAt',
      render: (category) =>
        category.validEndAt ? formatUTCDateToJST(category.validEndAt as unknown as string) : '-',
    },
    {
      header: 'ステータス',
      accessorKey: 'isActive',
      sortKey: 'isActive',
    },
    {
      header: '更新日',
      accessorKey: 'updatedAt',
      sortKey: 'updatedAt',
      render: (category) => formatUTCDateTimeToJST(category.updatedAt),
    },
  ];

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="メニューカテゴリ"
        resourceName="categories"
        data={categories}
        columns={columns}
        isLoading={categoriesLoading}
        error={categoriesError as Error}
        onDelete={async (category) => {
          await deleteCategoryMutation.mutateAsync({ organizationCode, id: category.id });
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
