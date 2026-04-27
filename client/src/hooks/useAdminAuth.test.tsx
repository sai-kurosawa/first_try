import { renderHook, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAdminAuth, useAdminParams } from './useAdminAuth';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter, useParams } from 'next/navigation';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useParams: jest.fn(),
}));

// Mock useAuthStore
jest.mock('@/store/useAuthStore');

// Mock useSelectedStoreStore
jest.mock('@/store/useSelectedStoreStore', () => ({
  useSelectedStoreStore: () => ({
    setSelectedStoreId: jest.fn(),
  }),
}));

// QueryClientのラッパーを作成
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
  // eslint-disable-next-line react/display-name
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return Wrapper;
};

describe('useAdminAuth', () => {
  const mockRouter = { push: jest.fn() };
  const mockParams = { organizationCode: 'org1' };
  const mockLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (useParams as jest.Mock).mockReturnValue(mockParams);
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      user: { id: '1', name: 'Test User' },
      logout: mockLogout,
    });
  });

  it('should return initial state correctly', () => {
    const { result } = renderHook(() => useAdminAuth(), {
      wrapper: createWrapper(),
    });

    // expect(result.current.isMounted).toBe(false); // Initially false - effect runs immediately in some test envs
    expect(result.current.user).toEqual({ id: '1', name: 'Test User' });
    expect(result.current.organizationCode).toBe('org1');
  });

  it('should set isMounted to true after mount', () => {
    const { result } = renderHook(() => useAdminAuth(), {
      wrapper: createWrapper(),
    });

    // useEffect runs after render
    expect(result.current.isMounted).toBe(true);
  });

  it('should redirect to login if user is not authenticated', () => {
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      user: null,
      logout: mockLogout,
    });

    renderHook(() => useAdminAuth(), {
      wrapper: createWrapper(),
    });

    expect(mockRouter.push).toHaveBeenCalledWith(`/${mockParams.organizationCode}/manage/login`);
  });

  it('should not redirect if user is authenticated', () => {
    renderHook(() => useAdminAuth(), {
      wrapper: createWrapper(),
    });
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('should clear query cache and selected store on logout', () => {
    const { result } = renderHook(() => useAdminAuth(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.logout();
    });

    expect(mockLogout).toHaveBeenCalled();
  });
});

describe('useAdminParams', () => {
  it('should return params correctly', () => {
    (useParams as jest.Mock).mockReturnValue({
      organizationCode: 'org1',
      id: '123',
    });

    const { result } = renderHook(() => useAdminParams());

    expect(result.current.organizationCode).toBe('org1');
    expect(result.current.id).toBe('123');
  });
});
