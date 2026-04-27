'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  useCategoryControllerCreate,
  useCategoryControllerFindOne,
  getCategoryControllerFindAllQueryKey,
} from '@/api/generated/categories/categories';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { categorySchema, categoryFields } from '@/lib/category-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

export default function NewCategoryPage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();
  const searchParams = useSearchParams();
  const duplicateFromId = searchParams.get('duplicateFrom');

  // 複製元のデータを取得
  const { data: duplicateData } = useCategoryControllerFindOne(
    organizationCode,
    duplicateFromId || '',
    {
      query: {
        enabled: !!duplicateFromId,
      },
    },
  );

  const createCategoryMutation = useCategoryControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const fields = categoryFields.filter((f) => f.name !== 'storeId');

  const defaultValues = useMemo(() => {
    if (duplicateData) {
      // 複製データがある場合はそれを使用
      return {
        name: duplicateData.name || '',
        storeId: duplicateData.storeId || selectedStoreId || '',
        rank: duplicateData.rank ?? 0,
        validStartAt:
          duplicateData.validStartAt &&
          !isNaN(new Date(duplicateData.validStartAt as unknown as string).getTime())
            ? new Date(duplicateData.validStartAt as unknown as string)
            : null,
        validEndAt:
          duplicateData.validEndAt &&
          !isNaN(new Date(duplicateData.validEndAt as unknown as string).getTime())
            ? new Date(duplicateData.validEndAt as unknown as string)
            : null,
        isActive: duplicateData.isActive ?? true,
      };
    }
    // 通常の新規作成
    return {
      name: '',
      storeId: selectedStoreId || '',
      rank: 0,
      validStartAt: null,
      validEndAt: null,
      isActive: true,
    };
  }, [duplicateData, selectedStoreId]);

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="メニューカテゴリ"
        resourceName="categories"
        schema={categorySchema}
        defaultValues={defaultValues}
        onSubmit={async (data) => {
          if (!selectedStoreId) {
            throw new Error('店舗が選択されていません');
          }
          await createCategoryMutation.mutateAsync({
            organizationCode,
            data: {
              name: data.name,
              storeId: selectedStoreId,
              rank: data.rank ?? 0,
              validStartAt: data.validStartAt ? data.validStartAt.toISOString() : undefined,
              validEndAt: data.validEndAt ? data.validEndAt.toISOString() : undefined,
              isActive: data.isActive,
            },
          });
        }}
        isPending={createCategoryMutation.isPending}
        error={createCategoryMutation.error as unknown as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
