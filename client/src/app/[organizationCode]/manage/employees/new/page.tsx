'use client';

import { useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  useEmployeeControllerCreate,
  useEmployeeControllerFindOne,
  getEmployeeControllerFindAllQueryKey,
} from '@/api/generated/employees/employees';
import { useStoreControllerFindAll } from '@/api/generated/stores/stores';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  employeeCreateSchema,
  createEmployeeCreateFields,
  EmployeeCreateFormData,
} from '@/lib/employee-utils';
import { useAdminParams, useAdminAuth } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';

export default function NewEmployeePage() {
  const { organizationCode } = useAdminParams();
  const { user, isMounted } = useAdminAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();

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
  const duplicateFromId = searchParams.get('duplicateFrom');

  // 複製元のデータを取得
  const { data: duplicateData } = useEmployeeControllerFindOne(
    organizationCode,
    duplicateFromId || '',
    {
      query: {
        enabled: !!duplicateFromId,
      },
    },
  );

  const { data: storesResponse } = useStoreControllerFindAll(organizationCode, {
    limit: 1000,
  });
  const stores = storesResponse?.items ?? [];

  const createEmployeeMutation = useEmployeeControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/employees`);
      },
    },
  });

  const defaultValues: EmployeeCreateFormData = useMemo(() => {
    if (duplicateData) {
      // 複製データがある場合はそれを使用（メールアドレスは空にする）
      return {
        name: duplicateData.name || '',
        email: '', // 複製時はメールアドレスを空にする
        password: '', // パスワードは複製しない
        storeIds: duplicateData.storeIds || [],
        isOwner: duplicateData.isOwner ?? false,
      };
    }
    // 通常の新規作成
    return {
      name: '',
      email: '',
      password: '',
      storeIds: [],
      isOwner: false,
    };
  }, [duplicateData]);

  const storeOptions = stores.map((s) => ({ id: s.id, name: s.name }));

  if (isMounted && currentEmployeeData && !currentEmployeeData.isOwner) {
    return null;
  }

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="スタッフ"
        resourceName="employees"
        schema={employeeCreateSchema}
        defaultValues={defaultValues}
        onSubmit={async (formData) => {
          await createEmployeeMutation.mutateAsync({
            organizationCode,
            data: {
              name: formData.name,
              email: formData.email,
              password: formData.password,
              storeIds: formData.storeIds,
              isOwner: formData.isOwner,
            },
          });
        }}
        isLoading={false}
        isPending={createEmployeeMutation.isPending}
        error={createEmployeeMutation.error as unknown as Error}
        fields={createEmployeeCreateFields(storeOptions)}
      />
    </EmployeeLayout>
  );
}
