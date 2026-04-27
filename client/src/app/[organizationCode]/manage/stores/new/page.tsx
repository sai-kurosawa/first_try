'use client';

import { useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  useStoreControllerCreate,
  useStoreControllerFindOne,
  getStoreControllerFindAllQueryKey,
} from '@/api/generated/stores/stores';
import { useEmployeeControllerFindOne } from '@/api/generated/employees/employees';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { storeSchema, storeFields, StoreFormData } from '@/lib/store-utils';
import { useAdminParams, useAdminAuth } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { getAdminPath } from '@/lib/routes';

export default function NewStorePage() {
  const { organizationCode } = useAdminParams();
  const { user, isMounted } = useAdminAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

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
  const searchParams = useSearchParams();
  const duplicateFromId = searchParams.get('duplicateFrom');

  // 複製元のデータを取得
  const { data: duplicateData } = useStoreControllerFindOne(
    organizationCode,
    duplicateFromId || '',
    {
      query: {
        enabled: !!duplicateFromId,
      },
    },
  );

  const createStoreMutation = useStoreControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindAllQueryKey(organizationCode),
        });
        router.push(`${getAdminPath(organizationCode)}/stores`);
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

  const defaultValues: StoreFormData = useMemo(() => {
    if (duplicateData) {
      // 複製データがある場合はそれを使用（店舗コードは空にする）
      return {
        code: '', // 複製時は店舗コードを空にする
        name: duplicateData.name || '',
        email: normalizeEmail(duplicateData.email),
        postalCode: duplicateData.postalCode || '',
        prefecture: duplicateData.prefecture || '',
        address: duplicateData.address || '',
        phone: duplicateData.phone || '',
        siteName: duplicateData.siteName || '',
        description: duplicateData.description || '',
        mainColor: duplicateData.mainColor || '',
        returnUrl: duplicateData.returnUrl || '',
        contactUrl: duplicateData.contactUrl || '',
        ga4MeasurementId: duplicateData.ga4MeasurementId || '',
        gtmContainerId: duplicateData.gtmContainerId || '',
        metaPixelId: duplicateData.metaPixelId || '',
        customScript: (duplicateData.customScript as unknown as string) || '',
        conversionScript: (duplicateData.conversionScript as unknown as string) || '',
        startTime: duplicateData.startTime || '',
        endTime: duplicateData.endTime || '',
        calendarSlotMinutes: (duplicateData as any).calendarSlotMinutes ?? 15,
        logo: duplicateData.logo || '',
        imageUrl: duplicateData.imageUrl || '',
        courseListImageUrl:
          (duplicateData as { courseListImageUrl?: string }).courseListImageUrl || '',
        courseListDescription:
          (duplicateData as { courseListDescription?: string }).courseListDescription || '',
        isActive: duplicateData.isActive ?? true,
      };
    }
    // 通常の新規作成
    return {
      code: '',
      name: '',
      email: [],
      postalCode: '',
      prefecture: '',
      address: '',
      phone: '',
      siteName: '',
      description: '',
      mainColor: '',
      returnUrl: '',
      contactUrl: '',
      ga4MeasurementId: '',
      gtmContainerId: '',
      metaPixelId: '',
      customScript: '',
      conversionScript: '',
      startTime: '',
      endTime: '',
      calendarSlotMinutes: 15,
      logo: '',
      imageUrl: '',
      courseListImageUrl: '',
      courseListDescription: '',
      isActive: true,
    };
  }, [duplicateData]);

  const fields = storeFields.map((f) =>
    f.name === 'logo'
      ? { ...f, organizationCode, category: 'stores' as const, maxImages: 1 }
      : f.name === 'imageUrl'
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
        schema={storeSchema}
        defaultValues={defaultValues}
        onSubmit={async (formData) => {
          await createStoreMutation.mutateAsync({
            organizationCode,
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
            } as any,
          });
        }}
        isLoading={false}
        isPending={createStoreMutation.isPending}
        error={createStoreMutation.error as unknown as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
