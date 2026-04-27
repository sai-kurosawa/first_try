import {
  useSessionControllerFindAll,
  useSessionControllerFindOne,
  useSessionControllerCreate,
  useSessionControllerUpdate,
  useSessionControllerRemove,
  getSessionControllerFindAllQueryKey,
  getSessionControllerFindOneQueryKey,
} from '@/api/generated/sessions/sessions';
import { SessionResponseDto } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectedStoreStore } from '@/store/useSelectedStoreStore';

export type Session = SessionResponseDto;

export function useSessions(organizationCode: string) {
  const { selectedStoreId } = useSelectedStoreStore();
  return useSessionControllerFindAll(
    organizationCode,
    {
      storeId: selectedStoreId || '',
    },
    {
      query: {
        enabled: !!selectedStoreId,
      },
    },
  );
}

export function useSession(organizationCode: string, id: string) {
  return useSessionControllerFindOne(organizationCode, id, {
    query: {
      enabled: !!id,
    },
  });
}

export function useCreateSession(organizationCode: string) {
  const queryClient = useQueryClient();
  return useSessionControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}

export function useUpdateSession(organizationCode: string, id: string) {
  const queryClient = useQueryClient();
  return useSessionControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
        });
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindOneQueryKey(organizationCode, id),
        });
      },
    },
  });
}

export function useDeleteSession(organizationCode: string) {
  const queryClient = useQueryClient();
  return useSessionControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getSessionControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}
