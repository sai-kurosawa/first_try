import { renderHook } from '@testing-library/react';
import {
  useSchedules,
  useSchedule,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
} from './useSchedules';
import { useQueryClient } from '@tanstack/react-query';
import {
  useScheduleControllerFindAll,
  useScheduleControllerFindOne,
  useScheduleControllerCreate,
  useScheduleControllerUpdate,
  useScheduleControllerRemove,
  getScheduleControllerFindAllQueryKey,
  getScheduleControllerFindOneQueryKey,
} from '@/api/generated/schedules/schedules';

// Mock dependencies
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: jest.fn(),
}));

jest.mock('@/api/generated/schedules/schedules', () => ({
  useScheduleControllerFindAll: jest.fn(),
  useScheduleControllerFindOne: jest.fn(),
  useScheduleControllerCreate: jest.fn(),
  useScheduleControllerUpdate: jest.fn(),
  useScheduleControllerRemove: jest.fn(),
  getScheduleControllerFindAllQueryKey: jest.fn(),
  getScheduleControllerFindOneQueryKey: jest.fn(),
}));

jest.mock('@/store/useSelectedStoreStore', () => ({
  useSelectedStoreStore: jest.fn(() => ({
    selectedStoreId: undefined,
  })),
}));

describe('useSchedules hooks', () => {
  const mockOrganizationCode = 'org1';
  const mockQueryClient = {
    invalidateQueries: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useQueryClient as jest.Mock).mockReturnValue(mockQueryClient);
    (getScheduleControllerFindAllQueryKey as jest.Mock).mockReturnValue(['schedules']);
    (getScheduleControllerFindOneQueryKey as jest.Mock).mockReturnValue(['schedule', '123']);
  });

  describe('useSchedules', () => {
    it('should call useScheduleControllerFindAll', () => {
      renderHook(() => useSchedules(mockOrganizationCode));
      expect(useScheduleControllerFindAll).toHaveBeenCalledWith(
        mockOrganizationCode,
        {
          limit: 1000,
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

  describe('useSchedule', () => {
    it('should call useScheduleControllerFindOne with enabled true when id is provided', () => {
      const id = '123';
      renderHook(() => useSchedule(mockOrganizationCode, id));
      expect(useScheduleControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: true },
      });
    });

    it('should disable query if id is empty', () => {
      const id = '';
      renderHook(() => useSchedule(mockOrganizationCode, id));
      expect(useScheduleControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: false },
      });
    });
  });

  describe('useCreateSchedule', () => {
    it('should call useScheduleControllerCreate and invalidate queries on success', () => {
      let mutationOptions: any;
      (useScheduleControllerCreate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useCreateSchedule(mockOrganizationCode));

      expect(useScheduleControllerCreate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['schedules'],
      });
    });
  });

  describe('useUpdateSchedule', () => {
    it('should call useScheduleControllerUpdate and invalidate queries on success', () => {
      const id = '123';
      let mutationOptions: any;
      (useScheduleControllerUpdate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useUpdateSchedule(mockOrganizationCode, id));

      expect(useScheduleControllerUpdate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledTimes(2);
      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['schedules'],
      });
      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['schedule', '123'],
      });
    });
  });

  describe('useDeleteSchedule', () => {
    it('should call useScheduleControllerRemove and invalidate queries on success', () => {
      let mutationOptions: any;
      (useScheduleControllerRemove as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useDeleteSchedule(mockOrganizationCode));

      expect(useScheduleControllerRemove).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['schedules'],
      });
    });
  });
});
