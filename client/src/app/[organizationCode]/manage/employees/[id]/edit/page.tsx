'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  useEmployeeControllerFindOne,
  useEmployeeControllerUpdate,
  useEmployeeControllerRemove,
  getEmployeeControllerFindAllQueryKey,
  getEmployeeControllerFindOneQueryKey,
} from '@/api/generated/employees/employees';
import { useStoreControllerFindAll } from '@/api/generated/stores/stores';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import {
  employeeUpdateSchema,
  createEmployeeUpdateFields,
  EmployeeUpdateFormData,
} from '@/lib/employee-utils';
import { useAdminParams, useAdminAuth } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';

export default function EmployeeEditPage() {
  const { organizationCode, id } = useAdminParams();
  const router = useRouter();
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

  const { data, isLoading, error } = useEmployeeControllerFindOne(organizationCode, id);
  const { data: storesResponse } = useStoreControllerFindAll(organizationCode, {
    limit: 1000,
  });
  const stores = storesResponse?.items ?? [];

  const updateEmployeeMutation = useEmployeeControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteEmployeeMutation = useEmployeeControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  const defaultValues: EmployeeUpdateFormData = {
    name: data?.name || '',
    email: data?.email || '',
    password: '',
    storeIds: data?.storeIds || [],
    isOwner: data?.isOwner ?? false,
  };

  const storeOptions = stores.map((s) => ({ id: s.id, name: s.name }));

  if (isMounted && currentEmployeeData && !currentEmployeeData.isOwner) {
    return null;
  }

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="スタッフ"
        resourceName="employees"
        data={data}
        schema={employeeUpdateSchema}
        defaultValues={defaultValues}
        showDuplicateButton={true}
        onSubmit={async (formData) => {
          await updateEmployeeMutation.mutateAsync({
            organizationCode,
            id,
            data: {
              name: formData.name,
              email: formData.email,
              password: formData.password || undefined,
              storeIds: formData.storeIds,
              isOwner: formData.isOwner,
            },
          });
        }}
        onDelete={async () => {
          await deleteEmployeeMutation.mutateAsync({ organizationCode, id });
        }}
        isLoading={isLoading}
        isPending={updateEmployeeMutation.isPending || deleteEmployeeMutation.isPending}
        error={(error || updateEmployeeMutation.error || deleteEmployeeMutation.error) as Error}
        fields={createEmployeeUpdateFields(storeOptions)}
      />
    </EmployeeLayout>
  );
}
