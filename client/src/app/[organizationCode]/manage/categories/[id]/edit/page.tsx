'use client';

import { useMemo } from 'react';
import {
  useCategoryControllerFindOne,
  useCategoryControllerUpdate,
  useCategoryControllerRemove,
  getCategoryControllerFindAllQueryKey,
  getCategoryControllerFindOneQueryKey,
} from '@/api/generated/categories/categories';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { categorySchema, categoryFields } from '@/lib/category-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';

import { UpdateCategoryDtoValidStartAt, UpdateCategoryDtoValidEndAt } from '@/api/model';

export default function CategoryDetailPage() {
  const { organizationCode, id } = useAdminParams();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useCategoryControllerFindOne(organizationCode, id);

  const updateCategoryMutation = useCategoryControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteCategoryMutation = useCategoryControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const defaultValues = useMemo(() => {
    if (!data) return undefined;
    return {
      name: data.name || '',
      storeId: data.storeId || '',
      rank: data.rank ?? 0,
      validStartAt:
        data.validStartAt && !isNaN(new Date(data.validStartAt as unknown as string).getTime())
          ? new Date(data.validStartAt as unknown as string)
          : null,
      validEndAt:
        data.validEndAt && !isNaN(new Date(data.validEndAt as unknown as string).getTime())
          ? new Date(data.validEndAt as unknown as string)
          : null,
      isActive: data.isActive ?? true,
    };
  }, [data]);

  const isDataReady = !!(data && defaultValues);

  const fields = useMemo(() => categoryFields.filter((f) => f.name !== 'storeId'), []);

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
        itemName="メニューカテゴリ"
        resourceName="categories"
        data={data}
        schema={categorySchema}
        defaultValues={defaultValues}
        showDuplicateButton={true}
        onSubmit={async (formData) => {
          await updateCategoryMutation.mutateAsync({
            organizationCode,
            id,
            data: {
              name: formData.name,
              rank: formData.rank ?? 0,
              validStartAt: (formData.validStartAt
                ? formData.validStartAt.toISOString()
                : undefined) as unknown as UpdateCategoryDtoValidStartAt,
              validEndAt: (formData.validEndAt
                ? formData.validEndAt.toISOString()
                : undefined) as unknown as UpdateCategoryDtoValidEndAt,
              isActive: formData.isActive,
            },
          });
        }}
        onDelete={async () => {
          await deleteCategoryMutation.mutateAsync({ organizationCode, id });
        }}
        isPending={updateCategoryMutation.isPending || deleteCategoryMutation.isPending}
        error={
          (error ||
            updateCategoryMutation.error ||
            deleteCategoryMutation.error) as unknown as Error
        }
        fields={fields}
      />
    </EmployeeLayout>
  );
}
