import {
  useEmployeeControllerFindAll,
  useEmployeeControllerFindOne,
  useEmployeeControllerCreate,
  useEmployeeControllerUpdate,
  useEmployeeControllerRemove,
  getEmployeeControllerFindAllQueryKey,
} from '@/api/generated/employees/employees';
import { CreateEmployeeDto, EmployeeResponseDto, UpdateEmployeeDto } from '@/api/model';
import { useQueryClient } from '@tanstack/react-query';

export type Employee = EmployeeResponseDto;

export function useEmployees(organizationCode: string) {
  return useEmployeeControllerFindAll(organizationCode);
}

export function useEmployee(organizationCode: string, id: string) {
  return useEmployeeControllerFindOne(organizationCode, id, {
    query: {
      enabled: !!id,
    },
  });
}

export function useCreateEmployee(organizationCode: string) {
  const queryClient = useQueryClient();
  return useEmployeeControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}

export function useUpdateEmployee(organizationCode: string) {
  const queryClient = useQueryClient();
  return useEmployeeControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}

export function useDeleteEmployee(organizationCode: string) {
  const queryClient = useQueryClient();
  return useEmployeeControllerRemove({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getEmployeeControllerFindAllQueryKey(organizationCode),
        });
      },
    },
  });
}
