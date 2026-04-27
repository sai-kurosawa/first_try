import { renderHook, waitFor } from '@testing-library/react';
import { usePublicStore } from './usePublicStore';
import { generalStoresControllerGetStores } from '@/api/generated/general/general';

jest.mock('@/api/generated/general/general', () => ({
  generalStoresControllerGetStores: jest.fn(),
}));

describe('usePublicStore', () => {
  const mockOrganizationCode = 'org1';
  const mockStoreCode = 'store1';

  const mockStore = {
    id: 'store-1',
    code: 'store1',
    name: 'Test Store',
    email: 'test@example.com',
    hours: null,
    logo: null,
    imageUrl: '/images/store.jpg',
    siteName: 'Test Site',
    description: 'Test Description',
    startTime: '09:00',
    endTime: '18:00',
    mainColor: '#FF0000',
    returnUrl: 'https://example.com/lp',
    ga4MeasurementId: 'G-XXXXXXXXXX',
    gtmContainerId: 'GTM-XXXXXXX',
    metaPixelId: '1234567890',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch store data successfully', async () => {
    (generalStoresControllerGetStores as jest.Mock).mockResolvedValue([mockStore]);

    const { result } = renderHook(() => usePublicStore(mockOrganizationCode, mockStoreCode));

    expect(result.current.loading).toBe(true);
    expect(result.current.store).toBe(null);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.store).toEqual({
      id: 'store-1',
      code: 'store1',
      name: 'Test Store',
      email: 'test@example.com',
      hours: null,
      logo: null,
      imageUrl: '/images/store.jpg',
      courseListImageUrl: null,
      courseListDescription: null,
      siteName: 'Test Site',
      description: 'Test Description',
      startTime: '09:00',
      endTime: '18:00',
      calendarSlotMinutes: 15,
      mainColor: '#FF0000',
      returnUrl: 'https://example.com/lp',
      contactUrl: null,
      ga4MeasurementId: 'G-XXXXXXXXXX',
      gtmContainerId: 'GTM-XXXXXXX',
      metaPixelId: '1234567890',
      customScript: null,
      conversionScript: null,
      postalCode: null,
      prefecture: null,
      address: null,
      phone: null,
    });
    expect(result.current.error).toBe(null);
  });

  it('should handle store not found', async () => {
    (generalStoresControllerGetStores as jest.Mock).mockResolvedValue([]);

    const { result } = renderHook(() => usePublicStore(mockOrganizationCode, 'non-existent-store'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.store).toBe(null);
    expect(result.current.error).toBe('店舗が見つかりませんでした');
  });

  it('should handle API error', async () => {
    (generalStoresControllerGetStores as jest.Mock).mockRejectedValue(new Error('API Error'));

    const { result } = renderHook(() => usePublicStore(mockOrganizationCode, mockStoreCode));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.store).toBe(null);
    expect(result.current.error).toBe('店舗情報の取得に失敗しました');
  });

  it('should handle store with missing optional fields', async () => {
    const storeWithMinimalFields = {
      id: 'store-1',
      code: 'store1',
      name: 'Test Store',
    };

    (generalStoresControllerGetStores as jest.Mock).mockResolvedValue([storeWithMinimalFields]);

    const { result } = renderHook(() => usePublicStore(mockOrganizationCode, mockStoreCode));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.store).toEqual({
      id: 'store-1',
      code: 'store1',
      name: 'Test Store',
      email: null,
      hours: null,
      logo: null,
      imageUrl: null,
      courseListImageUrl: null,
      courseListDescription: null,
      siteName: null,
      description: null,
      startTime: null,
      endTime: null,
      calendarSlotMinutes: 15,
      mainColor: null,
      returnUrl: null,
      contactUrl: null,
      ga4MeasurementId: null,
      gtmContainerId: null,
      metaPixelId: null,
      customScript: null,
      conversionScript: null,
      postalCode: null,
      prefecture: null,
      address: null,
      phone: null,
    });
  });

  it('should refetch when organizationCode or storeCode changes', async () => {
    (generalStoresControllerGetStores as jest.Mock).mockResolvedValue([mockStore]);

    const { rerender } = renderHook(
      ({ orgCode, storeCode }) => usePublicStore(orgCode, storeCode),
      {
        initialProps: { orgCode: mockOrganizationCode, storeCode: mockStoreCode },
      },
    );

    await waitFor(() => {
      expect(generalStoresControllerGetStores).toHaveBeenCalledTimes(1);
    });

    rerender({ orgCode: 'org2', storeCode: mockStoreCode });

    await waitFor(() => {
      expect(generalStoresControllerGetStores).toHaveBeenCalledTimes(2);
    });
  });
});
