'use client';

import { useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import {
  MasterSearchList,
  Column,
  DetailSectionConfig,
} from '@/components/common/MasterSearchList';
import { DetailListItem } from '@/components/common/DetailList';
import {
  useCourseControllerFindAll,
  useCourseControllerRemove,
  getCourseControllerFindAllQueryKey,
} from '@/api/generated/courses/courses';
import { CourseResponseDto as Course } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { formatUTCDateTimeToJST, formatUTCDateToJST } from '@/lib/timezone-utils';

export default function CoursesPage() {
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [query, setQuery] = useState('');
  const limit = 20;

  const {
    data: coursesResponse,
    isLoading,
    error,
  } = useCourseControllerFindAll(
    organizationCode,
    {
      page,
      limit,
      sort,
      order,
      q: query,
      storeId: selectedStoreId || '',
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );

  const courses = coursesResponse?.items ?? [];
  const totalItems = coursesResponse?.total ?? 0;

  const deleteCourseMutation = useCourseControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindAllQueryKey(organizationCode),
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

  const columns: Column<Course>[] = [
    { header: 'メニュー名', accessorKey: 'name', sortKey: 'name', className: 'min-w-[160px]' },
    {
      header: '料金',
      accessorKey: 'basePrice',
      render: (c) => `${c.basePrice}円`,
      csvValue: (c) => `${c.basePrice}円`,
      sortKey: 'basePrice',
      className: 'w-32',
    },
    {
      header: '所要時間',
      accessorKey: 'duration',
      render: (c) => `${c.duration}分`,
      csvValue: (c) => `${c.duration}分`,
      sortKey: 'duration',
      className: 'w-28',
    },
    {
      header: 'ステータス',
      accessorKey: 'isActive',
      sortKey: 'isActive',
      className: 'w-24',
    },
    {
      header: '更新日',
      accessorKey: 'updatedAt',
      sortKey: 'updatedAt',
      render: (category) => formatUTCDateTimeToJST(category.updatedAt),
    },
  ];

  const detailSections: DetailSectionConfig<Course>[] = [
    {
      title: '基本情報',
      cols: 2,
      fields: [
        { label: 'メニュー名', accessorKey: 'name' },
        { label: '店舗', render: (c) => (c as any).storeName || (c as any).storeId },
        {
          label: 'ステータス',
          accessorKey: 'isActive',
        },
      ],
    },
    {
      title: '提供内容',
      cols: 2,
      fields: [
        { label: '定員', render: (c) => `${c.capacity}名` },
        { label: '所要時間', render: (c) => `${c.duration}分` },
        { label: '料金', render: (c) => `${c.basePrice}円` },
      ],
    },
    {
      title: '公開設定',
      fields: [
        { label: '公開開始', render: (c) => formatUTCDateToJST(c.validStartAt) },
        { label: '公開終了', render: (c) => formatUTCDateToJST(c.validEndAt) },
      ],
    },
    {
      title: '詳細',
      fields: [
        { label: '説明', accessorKey: 'description' },
        { label: '参加条件', accessorKey: 'requirements' },
        { label: '持ち物', accessorKey: 'itemsToBring' },
        { label: '備考', accessorKey: 'notes' },
        {
          label: '画像URL',
          render: (c) => <DetailListItem>{c.imageUrl || '-'}</DetailListItem>,
        },
        {
          label: 'YouTube動画URL',
          render: (c) => <DetailListItem>{c.videoUrl || '-'}</DetailListItem>,
        },
      ],
    },
  ];

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="メニュー"
        resourceName="courses"
        data={courses}
        isLoading={isLoading}
        error={error as Error}
        onDelete={async (course) => {
          await deleteCourseMutation.mutateAsync({ organizationCode, id: course.id });
        }}
        columns={columns}
        searchPlaceholder="メニュー名で検索..."
        itemNameColumn="name"
        detailSections={detailSections}
        isServerSide={true}
        totalItems={totalItems}
        currentPage={page}
        onPageChange={onPageChange}
        onSortChange={onSortChange}
        onSearchChange={onSearchChange}
        hideSearch={true}
        customSearchBar={
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Input
              type="text"
              placeholder="メニュー名で検索..."
              value={query}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 h-10"
            />
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
              🔍
            </span>
          </div>
        }
      />
    </EmployeeLayout>
  );
}
