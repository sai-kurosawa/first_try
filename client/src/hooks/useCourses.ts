import {
  useCourseControllerFindAll,
  useCourseControllerFindOne,
  useCourseControllerCreate,
  useCourseControllerUpdate,
  useCourseControllerRemove,
  getCourseControllerFindAllQueryKey,
  getCourseControllerFindOneQueryKey,
} from '@/api/generated/courses/courses';
import { CourseResponseDto } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

export type Course = CourseResponseDto;

export function useCourses(organizationCode: string) {
  const { selectedStoreId } = useSelectedStoreStore();
  return useCourseControllerFindAll(
    organizationCode,
    {
      limit: 1000,
      storeId: selectedStoreId || '',
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );
}

export function useCourse(organizationCode: string, id: string) {
  return useCourseControllerFindOne(organizationCode, id, {
    query: {
      enabled: !!id,
    },
  });
}

export function useCreateCourse(organizationCode: string) {
  const queryClient = useQueryClient();
  return useCourseControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}

export function useUpdateCourse(organizationCode: string, id: string) {
  const queryClient = useQueryClient();
  return useCourseControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });
}

export function useDeleteCourse(organizationCode: string) {
  const queryClient = useQueryClient();
  return useCourseControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCourseControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}
