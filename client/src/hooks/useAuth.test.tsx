import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLogin, useRegister, useRequestPasswordReset, useConfirmPasswordReset } from './useAuth';
import { useAuthStore } from '@/store/useAuthStore';
import {
  useAuthControllerLogin,
  useAuthControllerRegister,
  useAuthControllerRequestPasswordReset,
  useAuthControllerConfirmPasswordReset,
  authControllerLogin,
} from '@/api/generated/auth/auth';

// Mock orval generated functions
jest.mock('@/api/generated/auth/auth', () => ({
  useAuthControllerLogin: jest.fn(),
  useAuthControllerRegister: jest.fn(),
  useAuthControllerRequestPasswordReset: jest.fn(),
  useAuthControllerConfirmPasswordReset: jest.fn(),
  authControllerLogin: jest.fn(),
}));

// Mock useAuthStore
jest.mock('@/store/useAuthStore', () => ({
  useAuthStore: jest.fn(),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'TestWrapper';
  return Wrapper;
};

describe('useAuth Hooks', () => {
  const organizationCode = 'org1';
  const mockEmployee = {
    employeeId: 'user-123',
    email: 'test@example.com',
  };
  const mockToken = 'mock-access-token';
  const mockLoginResponse = {
    accessToken: mockToken,
    employeeId: mockEmployee.employeeId,
    email: mockEmployee.email,
  };

  const mockSetEmployee = jest.fn();
  const mockSetToken = jest.fn();
  const mockMutate = jest.fn();
  const mockMutateAsync = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      setEmployee: mockSetEmployee,
      setToken: mockSetToken,
    });

    // Mock useAuthControllerLogin
    (useAuthControllerLogin as jest.Mock).mockImplementation((options) => {
      return {
        mutate: mockMutate,
        mutateAsync: async (variables: any) => {
          const result = await (authControllerLogin as jest.Mock)(
            variables.organizationCode,
            variables.data,
          );
          if (options?.mutation?.onSuccess) {
            options.mutation.onSuccess(result, variables, undefined as any);
          }
          return result;
        },
        isSuccess: false,
        isError: false,
        isPending: false,
        data: undefined,
        error: undefined,
      };
    });

    // Mock useAuthControllerRegister
    (useAuthControllerRegister as jest.Mock).mockImplementation((options) => {
      return {
        mutate: mockMutate,
        mutateAsync: async (variables: any) => {
          const result = await Promise.resolve(undefined);
          if (options?.mutation?.onSuccess) {
            try {
              await options.mutation.onSuccess(result, variables, undefined as any);
            } catch (error) {
              // onSuccess内でエラーが発生した場合、それを再スローする
              throw error;
            }
          }
          return result;
        },
        isSuccess: false,
        isError: false,
        isPending: false,
        data: undefined,
        error: undefined,
      };
    });

    // Mock useAuthControllerRequestPasswordReset
    (useAuthControllerRequestPasswordReset as jest.Mock).mockReturnValue({
      mutate: mockMutate,
      mutateAsync: mockMutateAsync,
      isSuccess: false,
      isError: false,
      isPending: false,
      data: undefined,
      error: undefined,
    });

    // Mock useAuthControllerConfirmPasswordReset
    (useAuthControllerConfirmPasswordReset as jest.Mock).mockReturnValue({
      mutate: mockMutate,
      mutateAsync: mockMutateAsync,
      isSuccess: false,
      isError: false,
      isPending: false,
      data: undefined,
      error: undefined,
    });
  });

  describe('useLogin', () => {
    it('should call useAuthControllerLogin and update store on success', async () => {
      (authControllerLogin as jest.Mock).mockResolvedValue(mockLoginResponse);

      const { result } = renderHook(() => useLogin(organizationCode), {
        wrapper: createWrapper(),
      });

      await result.current.mutateAsync({
        organizationCode,
        data: {
          email: mockEmployee.email,
          password: 'password123',
        },
      });

      expect(useAuthControllerLogin).toHaveBeenCalled();
      expect(mockSetEmployee).toHaveBeenCalledWith({
        employeeId: mockEmployee.employeeId,
        email: mockEmployee.email,
      });
      expect(mockSetToken).toHaveBeenCalledWith(mockToken);
    });
  });

  describe('useRegister', () => {
    it('should call useAuthControllerRegister and authControllerLogin, then update store on success', async () => {
      (authControllerLogin as jest.Mock).mockResolvedValue(mockLoginResponse);

      const { result } = renderHook(() => useRegister(organizationCode), {
        wrapper: createWrapper(),
      });

      await result.current.mutateAsync({
        organizationCode,
        data: {
          name: 'Test User',
          email: mockEmployee.email,
          password: 'password123',
        },
      });

      expect(useAuthControllerRegister).toHaveBeenCalled();
      expect(authControllerLogin).toHaveBeenCalledWith(organizationCode, {
        email: mockEmployee.email,
        password: 'password123',
      });
      expect(mockSetEmployee).toHaveBeenCalledWith({
        employeeId: mockEmployee.employeeId,
        email: mockEmployee.email,
      });
      expect(mockSetToken).toHaveBeenCalledWith(mockToken);
    });

    it('should handle auto-login failure after successful registration', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const loginError = new Error('Auto-login failed');
      (authControllerLogin as jest.Mock).mockRejectedValue(loginError);

      const { result } = renderHook(() => useRegister(organizationCode), {
        wrapper: createWrapper(),
      });

      // 登録は成功するがログインは失敗する
      await expect(
        result.current.mutateAsync({
          organizationCode,
          data: {
            name: 'Test User',
            email: mockEmployee.email,
            password: 'password123',
          },
        }),
      ).rejects.toThrow('Auto-login failed');

      expect(useAuthControllerRegister).toHaveBeenCalled();
      expect(authControllerLogin).toHaveBeenCalledWith(organizationCode, {
        email: mockEmployee.email,
        password: 'password123',
      });
      // ログイン失敗時はstoreは更新されない
      expect(mockSetEmployee).not.toHaveBeenCalled();
      expect(mockSetToken).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('useRequestPasswordReset', () => {
    it('should call useAuthControllerRequestPasswordReset', () => {
      const { result } = renderHook(() => useRequestPasswordReset(organizationCode), {
        wrapper: createWrapper(),
      });

      expect(useAuthControllerRequestPasswordReset).toHaveBeenCalled();
      expect(result.current).toBeDefined();
    });
  });

  describe('useConfirmPasswordReset', () => {
    it('should call useAuthControllerConfirmPasswordReset', () => {
      const { result } = renderHook(() => useConfirmPasswordReset(organizationCode), {
        wrapper: createWrapper(),
      });

      expect(useAuthControllerConfirmPasswordReset).toHaveBeenCalled();
      expect(result.current).toBeDefined();
    });
  });
});
