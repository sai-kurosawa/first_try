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
  useMailTemplateControllerFindAll,
  useMailTemplateControllerRemove,
  getMailTemplateControllerFindAllQueryKey,
} from '@/api/generated/mail-templates/mail-templates';
import { MailTemplateResponseDto } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { formatUTCDateTimeToJST } from '@/lib/timezone-utils';

export default function EmailTemplatesPage() {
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
    data: response,
    isLoading,
    error,
  } = useMailTemplateControllerFindAll(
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

  const templates = response?.items ?? [];
  const totalItems = response?.total ?? 0;

  const deleteTemplateMutation = useMailTemplateControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getMailTemplateControllerFindAllQueryKey(organizationCode),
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

  const columns: Column<MailTemplateResponseDto>[] = [
    {
      header: 'テンプレート名',
      accessorKey: 'name',
      sortKey: 'name',
      className: 'min-w-[200px]',
    },
    {
      header: '件名',
      accessorKey: 'titleTemplate',
      className: 'min-w-[250px]',
    },
    {
      header: 'ステータス',
      accessorKey: 'isActive',
      className: 'w-24',
    },
    {
      header: '更新日',
      accessorKey: 'updatedAt',
      sortKey: 'updatedAt',
      render: (category) => formatUTCDateTimeToJST(category.updatedAt),
    },
  ];

  const detailSections: DetailSectionConfig<MailTemplateResponseDto>[] = [
    {
      title: '基本情報',
      cols: 2,
      fields: [
        { label: 'テンプレート名', accessorKey: 'name' },
        { label: 'ステータス', accessorKey: 'isActive' },
      ],
    },
    {
      title: 'メール内容',
      fields: [
        { label: '件名', accessorKey: 'titleTemplate' },
        {
          label: '本文',
          render: (t) => (
            <DetailListItem className="whitespace-pre-wrap">{t.bodyTemplate}</DetailListItem>
          ),
        },
      ],
    },
    {
      title: 'メタ情報',
      fields: [
        {
          label: '作成日時',
          render: (t) => <DetailListItem>{formatUTCDateTimeToJST(t.createdAt)}</DetailListItem>,
        },
        {
          label: '更新日時',
          render: (t) => <DetailListItem>{formatUTCDateTimeToJST(t.updatedAt)}</DetailListItem>,
        },
        { label: 'ID', accessorKey: 'id' },
      ],
    },
  ];

  return (
    <EmployeeLayout>
      <MasterSearchList
        itemName="メールテンプレート"
        resourceName="email-templates"
        data={templates}
        isLoading={isLoading}
        error={error as Error}
        onDelete={async (template) => {
          await deleteTemplateMutation.mutateAsync({ organizationCode, id: template.id });
        }}
        columns={columns}
        searchPlaceholder="テンプレート名・件名・本文で検索..."
        itemNameColumn="name"
        detailSections={detailSections}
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
