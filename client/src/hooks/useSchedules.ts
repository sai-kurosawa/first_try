import {
  useScheduleControllerFindAll,
  useScheduleControllerFindOne,
  useScheduleControllerCreate,
  useScheduleControllerUpdate,
  useScheduleControllerRemove,
  getScheduleControllerFindAllQueryKey,
  getScheduleControllerFindOneQueryKey,
} from '@/api/generated/schedules/schedules';
import { ScheduleResponseDto } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

export type Schedule = ScheduleResponseDto;

export function useSchedules(organizationCode: string) {
  const { selectedStoreId } = useSelectedStoreStore();
  return useScheduleControllerFindAll(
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

export function useSchedule(organizationCode: string, id: string) {
  return useScheduleControllerFindOne(organizationCode, id, {
    query: {
      enabled: !!id,
    },
  });
}

export function useCreateSchedule(organizationCode: string) {
  const queryClient = useQueryClient();
  return useScheduleControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}

export function useUpdateSchedule(organizationCode: string, id: string) {
  const queryClient = useQueryClient();
  return useScheduleControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });
}

export function useDeleteSchedule(organizationCode: string) {
  const queryClient = useQueryClient();
  return useScheduleControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getScheduleControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}
