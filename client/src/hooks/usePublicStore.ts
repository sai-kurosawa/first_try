import { useState, useEffect } from 'react';
import { generalStoresControllerGetStores } from '@/api/generated/general/general';
import { PublicStore } from '@/lib/public-store-types';

/**
 * 一般公開用のstore情報を取得するカスタムフック
 */
export function usePublicStore(
  organizationCode: string,
  storeCode: string,
): {
  store: PublicStore | null;
  loading: boolean;
  error: string | null;
} {
  const [store, setStore] = useState<PublicStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const storesData = await generalStoresControllerGetStores(organizationCode);
        const foundStore = storesData.find((s) => s.code === storeCode);

        if (!foundStore) {
          setError('店舗が見つかりませんでした');
          setLoading(false);
          return;
        }

        setStore({
          id: foundStore.id,
          code: foundStore.code,
          name: foundStore.name,
          email: (foundStore as any).email ?? null,
          postalCode: (foundStore as any).postalCode ?? null,
          prefecture: (foundStore as any).prefecture ?? null,
          address: (foundStore as any).address ?? null,
          phone: (foundStore as any).phone ?? null,
          hours: (foundStore as any).hours ?? null,
          logo: (foundStore as any).logo ?? null,
          imageUrl: (foundStore as any).imageUrl ?? null,
          courseListImageUrl: (foundStore as any).courseListImageUrl ?? null,
          courseListDescription: (foundStore as any).courseListDescription ?? null,
          siteName: (foundStore as any).siteName ?? null,
          description: (foundStore as any).description ?? null,
          startTime: (foundStore as any).startTime ?? null,
          endTime: (foundStore as any).endTime ?? null,
          calendarSlotMinutes: (foundStore as any).calendarSlotMinutes ?? 15,
          mainColor: (foundStore as any).mainColor ?? null,
          returnUrl: (foundStore as any).returnUrl ?? null,
          contactUrl: (foundStore as any).contactUrl ?? null,
          ga4MeasurementId: (foundStore as any).ga4MeasurementId ?? null,
          gtmContainerId: (foundStore as any).gtmContainerId ?? null,
          metaPixelId: (foundStore as any).metaPixelId ?? null,
          customScript: (foundStore as any).customScript ?? null,
          conversionScript: (foundStore as any).conversionScript ?? null,
        });
      } catch (err) {
        console.error('Failed to fetch store:', err);
        setError('店舗情報の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchStore();
  }, [organizationCode, storeCode]);

  return { store, loading, error };
}
