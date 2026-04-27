import {
  useAuthControllerLogin,
  useAuthControllerRegister,
  useAuthControllerRequestPasswordReset,
  useAuthControllerConfirmPasswordReset,
  authControllerLogin,
} from '@/api/generated/auth/auth';
import { useAuthStore } from '@/store/useAuthStore';

export function useLogin(organizationCode: string) {
  const { setEmployee, setToken } = useAuthStore();

  return useAuthControllerLogin({
    mutation: {
      onSuccess: (response) => {
        // 成功時にstoreを更新
        setEmployee({ employeeId: response.employeeId, email: response.email });
        setToken(response.accessToken);
      },
    },
  });
}

export function useRegister(organizationCode: string) {
  const { setEmployee, setToken } = useAuthStore();

  const registerMutation = useAuthControllerRegister({
    mutation: {
      onSuccess: async (_, variables) => {
        // 登録後は自動ログイン
        try {
          const loginResponse = await authControllerLogin(organizationCode, {
            email: variables.data.email,
            password: variables.data.password,
          });
          // 成功時にstoreを更新
          setEmployee({ employeeId: loginResponse.employeeId, email: loginResponse.email });
          setToken(loginResponse.accessToken);
        } catch (error) {
          // Re-throw for caller to handle
          throw error;
        }
      },
    },
  });

  return registerMutation;
}

export function useRequestPasswordReset(organizationCode: string) {
  return useAuthControllerRequestPasswordReset();
}

export function useConfirmPasswordReset(organizationCode: string) {
  return useAuthControllerConfirmPasswordReset();
}
