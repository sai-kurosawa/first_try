import { renderHook } from '@testing-library/react';
import {
  useCourses,
  useCourse,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
} from './useCourses';
import { useQueryClient } from '@tanstack/react-query';
import {
  useCourseControllerFindAll,
  useCourseControllerFindOne,
  useCourseControllerCreate,
  useCourseControllerUpdate,
  useCourseControllerRemove,
  getCourseControllerFindAllQueryKey,
  getCourseControllerFindOneQueryKey,
} from '@/api/generated/courses/courses';

// Mock dependencies
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: jest.fn(),
}));

jest.mock('@/api/generated/courses/courses', () => ({
  useCourseControllerFindAll: jest.fn(),
  useCourseControllerFindOne: jest.fn(),
  useCourseControllerCreate: jest.fn(),
  useCourseControllerUpdate: jest.fn(),
  useCourseControllerRemove: jest.fn(),
  getCourseControllerFindAllQueryKey: jest.fn(),
  getCourseControllerFindOneQueryKey: jest.fn(),
}));

jest.mock('@/store/useSelectedStoreStore', () => ({
  useSelectedStoreStore: jest.fn(() => ({
    selectedStoreId: undefined,
  })),
}));

describe('useCourses hooks', () => {
  const mockOrganizationCode = 'org1';
  const mockQueryClient = {
    invalidateQueries: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useQueryClient as jest.Mock).mockReturnValue(mockQueryClient);
    (getCourseControllerFindAllQueryKey as jest.Mock).mockReturnValue(['courses']);
    (getCourseControllerFindOneQueryKey as jest.Mock).mockReturnValue(['course', '123']);
  });

  describe('useCourses', () => {
    it('should call useCourseControllerFindAll', () => {
      renderHook(() => useCourses(mockOrganizationCode));
      expect(useCourseControllerFindAll).toHaveBeenCalledWith(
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

  describe('useCourse', () => {
    it('should call useCourseControllerFindOne with enabled true when id is provided', () => {
      const id = '123';
      renderHook(() => useCourse(mockOrganizationCode, id));
      expect(useCourseControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: true },
      });
    });

    it('should disable query if id is empty', () => {
      const id = '';
      renderHook(() => useCourse(mockOrganizationCode, id));
      expect(useCourseControllerFindOne).toHaveBeenCalledWith(mockOrganizationCode, id, {
        query: { enabled: false },
      });
    });
  });

  describe('useCreateCourse', () => {
    it('should call useCourseControllerCreate and invalidate queries on success', () => {
      let mutationOptions: any;
      (useCourseControllerCreate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useCreateCourse(mockOrganizationCode));

      expect(useCourseControllerCreate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['courses'],
      });
    });
  });

  describe('useUpdateCourse', () => {
    it('should call useCourseControllerUpdate and invalidate queries on success', () => {
      const id = '123';
      let mutationOptions: any;
      (useCourseControllerUpdate as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useUpdateCourse(mockOrganizationCode, id));

      expect(useCourseControllerUpdate).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledTimes(2);
      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['courses'],
      });
      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['course', '123'],
      });
    });
  });

  describe('useDeleteCourse', () => {
    it('should call useCourseControllerRemove and invalidate queries on success', () => {
      let mutationOptions: any;
      (useCourseControllerRemove as jest.Mock).mockImplementation((options) => {
        mutationOptions = options;
        return { mutate: jest.fn() };
      });

      renderHook(() => useDeleteCourse(mockOrganizationCode));

      expect(useCourseControllerRemove).toHaveBeenCalled();

      // Simulate success
      mutationOptions.mutation.onSuccess();

      expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
        queryKey: ['courses'],
      });
    });
  });
});
