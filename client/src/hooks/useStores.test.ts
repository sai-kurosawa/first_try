import { renderHook, waitFor } from '@testing-library/react';
import { useStores, useStore, useCreateStore, useUpdateStore, useDeleteStore } from './useStores';
import { useQueryClient } from '@tanstack/react-query';
import {
  useStoreControllerFindAll,
  useStoreControllerFindOne,
  useStoreControllerCreate,
  useStoreControllerUpdate,
  useStoreControllerRemove,
  getStoreControllerFindAllQueryKey,
} from '@/api/generated/stores/stores';

// Mock dependencies
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: jest.fn(),
}));

jest.mock('@/api/generated/stores/stores', () => ({
  useStoreControllerFindAll: jest.fn(),
  useStoreControllerFindOne: jest.fn(),
  useStoreControllerCreate: jest.fn(),
  useStoreControllerUpdate: jest.fn(),
  useStoreControllerRemove: jest.fn(),
  getStoreControllerFindAllQueryKey: jest.fn(),
}));

describe('useStores hooks', () => {
  const mockOrganizationCode = 'org1';
  const mockQueryClient = {
    invalidateQueries: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useQueryClient as jest.Mock).mockReturnValue(mockQueryClient);
    (getStoreControllerFindAllQueryKey as jest.Mock).mockReturnValue(['stores']);
  });

  describe('useStores', () => {
    it('should call useStoreControllerFindAll', () => {
      renderHook(() => useStores(mockOrganizationCode));
      expect(useStoreControllerFindAll).toHaveBeenCalledWith(mockOrganizationCode, {
        limit: 1000,
      });
    });
  });

  describe('useStore', () => {
    it('should call useStoreControllerFindOne', () => {
      const id = '123';
      renderHook(() => useStore(mockOrganizationCode, id));
      expect(useStoreControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: true },
      });
    });

    it('should disable query if id is empty', () => {
      const id = '';
      renderHook(() => useStore(mockOrganizationCode, id));
      expect(useStoreControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: false },
      });
    });
  });

  describe('useCreateStore', () => {
    it('should call useStoreControllerCreate and invalidate queries on success', async () => {
      let mutationOptions: any;
      (useStoreControllerCreate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useCreateStore(mockOrganizationCode));

      expect(useStoreControllerCreate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['stores'],
      });
    });
  });

  describe('useUpdateStore', () => {
    it('should call useStoreControllerUpdate and invalidate queries on success', () => {
      let mutationOptions: any;
      (useStoreControllerUpdate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useUpdateStore(mockOrganizationCode));

      expect(useStoreControllerUpdate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['stores'],
      });
    });
  });

  describe('useDeleteStore', () => {
    it('should call useStoreControllerRemove and invalidate queries on success', () => {
      let mutationOptions: any;
      (useStoreControllerRemove as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useDeleteStore(mockOrganizationCode));

      expect(useStoreControllerRemove).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['stores'],
      });
    });
  });
});
