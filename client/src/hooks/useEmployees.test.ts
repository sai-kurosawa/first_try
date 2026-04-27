import { renderHook } from '@testing-library/react';
import {
  useEmployees,
  useEmployee,
  useCreateEmployee,
  useUpdateEmployee,
  useDeleteEmployee,
} from './useEmployees';
import { useQueryClient } from '@tanstack/react-query';
import {
  useEmployeeControllerFindAll,
  useEmployeeControllerFindOne,
  useEmployeeControllerCreate,
  useEmployeeControllerUpdate,
  useEmployeeControllerRemove,
  getEmployeeControllerFindAllQueryKey,
} from '@/api/generated/employees/employees';

// Mock dependencies
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: jest.fn(),
}));

jest.mock('@/api/generated/employees/employees', () => ({
  useEmployeeControllerFindAll: jest.fn(),
  useEmployeeControllerFindOne: jest.fn(),
  useEmployeeControllerCreate: jest.fn(),
  useEmployeeControllerUpdate: jest.fn(),
  useEmployeeControllerRemove: jest.fn(),
  getEmployeeControllerFindAllQueryKey: jest.fn(),
}));

describe('useEmployees hooks', () => {
  const mockOrganizationCode = 'org1';
  const mockQueryClient = {
    invalidateQueries: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useQueryClient as jest.Mock).mockReturnValue(mockQueryClient);
    (getEmployeeControllerFindAllQueryKey as jest.Mock).mockReturnValue(['employees']);
  });

  describe('useEmployees', () => {
    it('should call useEmployeeControllerFindAll', () => {
      renderHook(() => useEmployees(mockOrganizationCode));
      expect(useEmployeeControllerFindAll).toHaveBeenCalledWith(mockOrganizationCode);
    });
  });

  describe('useEmployee', () => {
    it('should call useEmployeeControllerFindOne with enabled true when id is provided', () => {
      const id = '123';
      renderHook(() => useEmployee(mockOrganizationCode, id));
      expect(useEmployeeControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: true },
      });
    });

    it('should disable query if id is empty', () => {
      const id = '';
      renderHook(() => useEmployee(mockOrganizationCode, id));
      expect(useEmployeeControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: false },
      });
    });
  });

  describe('useCreateEmployee', () => {
    it('should call useEmployeeControllerCreate and invalidate queries on success', () => {
      let mutationOptions: any;
      (useEmployeeControllerCreate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useCreateEmployee(mockOrganizationCode));

      expect(useEmployeeControllerCreate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['employees'],
      });
    });
  });

  describe('useUpdateEmployee', () => {
    it('should call useEmployeeControllerUpdate and invalidate queries on success', () => {
      let mutationOptions: any;
      (useEmployeeControllerUpdate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useUpdateEmployee(mockOrganizationCode));

      expect(useEmployeeControllerUpdate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['employees'],
      });
    });
  });

  describe('useDeleteEmployee', () => {
    it('should call useEmployeeControllerRemove and invalidate queries on success', () => {
      let mutationOptions: any;
      (useEmployeeControllerRemove as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useDeleteEmployee(mockOrganizationCode));

      expect(useEmployeeControllerRemove).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['employees'],
      });
    });
  });
});
