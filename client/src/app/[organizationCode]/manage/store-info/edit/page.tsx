'use client';

import React from 'react';
import Link from 'next/link';
import {
  useStoreControllerFindOne,
  getStoreControllerFindOneQueryKey,
  useStoreControllerUpdateInfo,
} from '@/api/generated/stores/stores';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { MasterEdit } from '@/components/common/MasterEdit';
import { storeInfoSchema, storeInfoFields, StoreInfoFormData } from '@/lib/store-utils';
import { useAdminParams } from '@/hooks/useAdminAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';
import { getAdminPath } from '@/lib/routes';

export default function StoreInfoEditPage() {
  const { organizationCode } = useAdminParams();
  const queryClient = useQueryClient();
  const { selectedStoreId } = useSelectedStoreStore();

  const { data, isLoading, error } = useStoreControllerFindOne(
    organizationCode,
    selectedStoreId ?? '',
    { query: { enabled: !!selectedStoreId } },
  );

  const updateStoreInfoMutation = useStoreControllerUpdateInfo({
    mutation: {
      onSuccess: () => {
        if (selectedStoreId) {
          queryClient.invalidateQueries({
            queryKey: getStoreControllerFindOneQueryKey(organizationCode, selectedStoreId),
          });
        }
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

  const defaultValues: StoreInfoFormData = React.useMemo(
    () =>
      data
        ? {
            name: data.name ?? '',
            email: normalizeEmail(data.email),
            postalCode: (data.postalCode as unknown as string) ?? '',
            prefecture: (data.prefecture as unknown as string) ?? '',
            address: (data.address as unknown as string) ?? '',
            phone: (data.phone as unknown as string) ?? '',
            siteName: (data.siteName as unknown as string) ?? '',
            description: (data.description as unknown as string) ?? '',
            mainColor: (data.mainColor as unknown as string) ?? '',
            returnUrl: (data.returnUrl as unknown as string) ?? '',
            contactUrl: (data.contactUrl as unknown as string) ?? '',
            ga4MeasurementId: (data.ga4MeasurementId as unknown as string) ?? '',
            gtmContainerId: (data.gtmContainerId as unknown as string) ?? '',
            metaPixelId: (data.metaPixelId as unknown as string) ?? '',
            customScript: (data.customScript as unknown as string) ?? '',
            conversionScript: (data.conversionScript as unknown as string) ?? '',
            startTime: (data.startTime as unknown as string) ?? '',
            endTime: (data.endTime as unknown as string) ?? '',
            calendarSlotMinutes: (data.calendarSlotMinutes as unknown as number) ?? 15,
            logo: (data.logo as unknown as string) ?? '',
            imageUrl: (data.imageUrl as unknown as string) ?? '',
            courseListImageUrl: (data as { courseListImageUrl?: string }).courseListImageUrl ?? '',
            courseListDescription:
              (data as { courseListDescription?: string }).courseListDescription ?? '',
          }
        : ({} as StoreInfoFormData),
    [data],
  );

  const fields = storeInfoFields.map((f) =>
    f.name === 'logo'
      ? { ...f, organizationCode, category: 'stores' as const, maxImages: 1 }
      : f.name === 'imageUrl' || f.name === 'courseListImageUrl'
        ? { ...f, organizationCode, category: 'stores' as const }
        : f,
  );

  if (!selectedStoreId) {
    return (
      <EmployeeLayout>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-800">
          <p className="font-medium">店舗が選択されていません</p>
          <p className="mt-1 text-sm">
            ヘッダーから店舗を選択したうえで、店舗情報の編集を行ってください。
          </p>
          <Link
            href={getAdminPath(organizationCode)}
            className="mt-4 inline-block text-sm font-medium text-amber-700 underline hover:no-underline"
          >
            ダッシュボードへ戻る
          </Link>
        </div>
      </EmployeeLayout>
    );
  }

  return (
    <EmployeeLayout>
      <MasterEdit
        itemName="店舗情報"
        resourceName="stores"
        showBackButton={false}
        data={data}
        schema={storeInfoSchema}
        defaultValues={defaultValues}
        showDuplicateButton={false}
        onSubmit={async (formData) => {
          await updateStoreInfoMutation.mutateAsync({
            organizationCode,
            id: selectedStoreId,
            data: {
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
            } as Record<string, unknown>,
          });
        }}
        isLoading={isLoading}
        isPending={updateStoreInfoMutation.isPending}
        error={(error || updateStoreInfoMutation.error) as unknown as Error}
        fields={fields}
      />
    </EmployeeLayout>
  );
}
