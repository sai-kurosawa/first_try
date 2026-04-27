import { renderHook } from '@testing-library/react';
import {
  useSessions,
  useSession,
  useCreateSession,
  useUpdateSession,
  useDeleteSession,
} from './useSessions';
import { useQueryClient } from '@tanstack/react-query';
import {
  useSessionControllerFindAll,
  useSessionControllerFindOne,
  useSessionControllerCreate,
  useSessionControllerUpdate,
  useSessionControllerRemove,
  getSessionControllerFindAllQueryKey,
  getSessionControllerFindOneQueryKey,
} from '@/api/generated/sessions/sessions';

// Mock dependencies
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: jest.fn(),
}));

jest.mock('@/api/generated/sessions/sessions', () => ({
  useSessionControllerFindAll: jest.fn(),
  useSessionControllerFindOne: jest.fn(),
  useSessionControllerCreate: jest.fn(),
  useSessionControllerUpdate: jest.fn(),
  useSessionControllerRemove: jest.fn(),
  getSessionControllerFindAllQueryKey: jest.fn(),
  getSessionControllerFindOneQueryKey: jest.fn(),
}));

jest.mock('@/store/useSelectedStoreStore', () => ({
  useSelectedStoreStore: jest.fn(() => ({
    selectedStoreId: undefined,
  })),
}));

describe('useSessions hooks', () => {
  const mockOrganizationCode = 'org1';
  const mockQueryClient = {
    invalidateQueries: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useQueryClient as jest.Mock).mockReturnValue(mockQueryClient);
    (getSessionControllerFindAllQueryKey as jest.Mock).mockReturnValue(['sessions']);
    (getSessionControllerFindOneQueryKey as jest.Mock).mockReturnValue(['session', '123']);
  });

  describe('useSessions', () => {
    it('should call useSessionControllerFindAll', () => {
      renderHook(() => useSessions(mockOrganizationCode));
      expect(useSessionControllerFindAll).toHaveBeenCalledWith(
        mockOrganizationCode,
        {
          storeId: '',
        },
        {
          query: {
            enabled: false,
          },
        },
      );
    });
  });

  describe('useSession', () => {
    it('should call useSessionControllerFindOne with enabled true when id is provided', () => {
      const id = '123';
      renderHook(() => useSession(mockOrganizationCode, id));
      expect(useSessionControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: true },
      });
    });

    it('should disable query if id is empty', () => {
      const id = '';
      renderHook(() => useSession(mockOrganizationCode, id));
      expect(useSessionControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: false },
      });
    });
  });

  describe('useCreateSession', () => {
    it('should call useSessionControllerCreate and invalidate queries on success', () => {
      let mutationOptions: any;
      (useSessionControllerCreate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useCreateSession(mockOrganizationCode));

      expect(useSessionControllerCreate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['sessions'],
      });
    });
  });

  describe('useUpdateSession', () => {
    it('should call useSessionControllerUpdate and invalidate queries on success', () => {
      const id = '123';
      let mutationOptions: any;
      (useSessionControllerUpdate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useUpdateSession(mockOrganizationCode, id));

      expect(useSessionControllerUpdate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledTimes(2);
      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['sessions'],
      });
      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['session', '123'],
      });
    });
  });

  describe('useDeleteSession', () => {
    it('should call useSessionControllerRemove and invalidate queries on success', () => {
      let mutationOptions: any;
      (useSessionControllerRemove as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useDeleteSession(mockOrganizationCode));

      expect(useSessionControllerRemove).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['sessions'],
      });
    });
  });
});
