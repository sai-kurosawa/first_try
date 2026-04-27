import {
  useStoreControllerFindAll,
  useStoreControllerCreate,
  useStoreControllerUpdate,
  useStoreControllerRemove,
  useStoreControllerFindOne,
  getStoreControllerFindAllQueryKey,
} from '@/api/generated/stores/stores';
import { StoreResponseDto, CreateStoreDto, UpdateStoreDto } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';

export type Store = StoreResponseDto;

export function useStores(organizationCode: string) {
  return useStoreControllerFindAll(organizationCode, {
    limit: 1000,
  });
}

export function useStore(organizationCode: string, id: string) {
  return useStoreControllerFindOne(organizationCode, id, {
    query: {
      enabled: !!id,
    },
  });
}

export function useCreateStore(organizationCode: string) {
  const queryClient = useQueryClient();
  return useStoreControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}

export function useUpdateStore(organizationCode: string) {
  const queryClient = useQueryClient();
  return useStoreControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}

export function useDeleteStore(organizationCode: string) {
  const queryClient = useQueryClient();
  return useStoreControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getStoreControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}
