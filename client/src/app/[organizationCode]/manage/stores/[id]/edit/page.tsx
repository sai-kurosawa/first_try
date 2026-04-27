'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  useStoreControllerFindOne,
  useStoreControllerUpdate,
  useStoreControllerRemove,
  getStoreControllerFindAllQueryKey,
  getStoreControllerFindOneQueryKey,
} from '@/api/generated/stores/stores';
import { useEmployeeControllerFindOne } from '@/api/generated/employees/employees';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { storeSchema, storeFields, StoreFormData } from '@/lib/store-utils';
import { useAdminParams, useAdminAuth } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';

export default function StoreEditPage() {
  const { organizationCode, id } = useAdminParams();
  const router = useRouter();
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

  const { data, isLoading, error } = useStoreControllerFindOne(organizationCode, id);

  const updateStoreMutation = useStoreControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });

  const deleteStoreMutation = useStoreControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });

  // APIレスポンスのemailを配列に変換するヘルパー
  const normalizeEmail = (email: string | string[] | null | undefined): string[] => {
    if (!email) return [];
    if (Array.isArray(email)) return email;
    // 後方互換性: カンマ区切り文字列からの変換
    return email
      .split(',')
      .map((e) => e.trim())
      .filter((e) => e.length > 0);
  };

  // データをフォームの形式に変換
  const defaultValues: StoreFormData = React.useMemo(
    () => ({
      code: data?.code || '',
      name: data?.name || '',
      email: normalizeEmail(data?.email),
      postalCode: (data?.postalCode as unknown as string) || '',
      prefecture: (data?.prefecture as unknown as string) || '',
      address: (data?.address as unknown as string) || '',
      phone: (data?.phone as unknown as string) || '',
      siteName: (data?.siteName as unknown as string) || '',
      description: (data?.description as unknown as string) || '',
      mainColor: (data?.mainColor as unknown as string) || '',
      returnUrl: (data?.returnUrl as unknown as string) || '',
      contactUrl: (data?.contactUrl as unknown as string) || '',
      ga4MeasurementId: (data?.ga4MeasurementId as unknown as string) || '',
      gtmContainerId: (data?.gtmContainerId as unknown as string) || '',
      metaPixelId: (data?.metaPixelId as unknown as string) || '',
      customScript: (data?.customScript as unknown as string) || '',
      conversionScript: (data?.conversionScript as unknown as string) || '',
      startTime: (data?.startTime as unknown as string) || '',
      endTime: (data?.endTime as unknown as string) || '',
      calendarSlotMinutes: (data?.calendarSlotMinutes as unknown as number) ?? 15,
      logo: (data?.logo as unknown as string) || '',
      imageUrl: (data?.imageUrl as unknown as string) || '',
      courseListImageUrl:
        ((data as { courseListImageUrl?: string })?.courseListImageUrl as string) || '',
      courseListDescription:
        ((data as { courseListDescription?: string })?.courseListDescription as string) || '',
      isActive: data?.isActive ?? true,
    }),
    [data],
  );

  const fields = storeFields.map((f) =>
    f.name === 'logo'
      ? { ...f, organizationCode, category: 'stores' as const, maxImages: 1 }
      : f.name === 'imageUrl' || f.name === 'courseListImageUrl'
        ? { ...f, organizationCode, category: 'stores' as const }
        : f,
  );

  if (isMounted && employeeData && !employeeData.isOwner) {
    return null;
  }

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="店舗"
        resourceName="stores"
        data={data}
        schema={storeSchema}
        defaultValues={defaultValues}
        showDuplicateButton={true}
        onSubmit={async (formData) => {
          await updateStoreMutation.mutateAsync({
            organizationCode,
            id,
            data: {
              code: formData.code,
              name: formData.name,
              email: formData.email || undefined,
              postalCode: formData.postalCode,
              prefecture: formData.prefecture,
              address: formData.address,
              phone: formData.phone,
              siteName: formData.siteName,
              description: formData.description,
              mainColor: formData.mainColor || undefined,
              returnUrl: formData.returnUrl || undefined,
              contactUrl: formData.contactUrl || undefined,
              ga4MeasurementId: formData.ga4MeasurementId || undefined,
              gtmContainerId: formData.gtmContainerId || undefined,
              metaPixelId: formData.metaPixelId || undefined,
              customScript: formData.customScript || undefined,
              conversionScript: formData.conversionScript || undefined,
              startTime: formData.startTime,
              endTime: formData.endTime,
              calendarSlotMinutes: formData.calendarSlotMinutes,
              logo: formData.logo,
              imageUrl: formData.imageUrl,
              courseListImageUrl: formData.courseListImageUrl,
              courseListDescription: formData.courseListDescription,
              isActive: formData.isActive,
            } as Record<string, unknown>,
          });
        }}
        onDelete={async () => {
          await deleteStoreMutation.mutateAsync({ organizationCode, id });
        }}
        isLoading={isLoading}
        isPending={updateStoreMutation.isPending || deleteStoreMutation.isPending}
        error={
          (error || updateStoreMutation.error || deleteStoreMutation.error) as unknown as Error
        }
        fields={fields}
      />
    </EmployeeLayout>
  );
}
