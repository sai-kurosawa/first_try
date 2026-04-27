import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from './useAuthStore';

describe('useAuthStore', () => {
  const mockEmployee = {
    employeeId: 'user-123',
    email: 'test@example.com',
  };
  const mockToken = 'mock-token';

  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  it('should have initial state', () => {
    const { result } = renderHook(() => useAuthStore());
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  describe('setEmployee', () => {
    it('should set user and isAuthenticated to true when user is provided', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setEmployee(mockEmployee);
      });

      expect(result.current.user).toEqual(mockEmployee);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should set user to null and isAuthenticated to false when null is provided', () => {
      useAuthStore.setState({
        user: mockEmployee,
        isAuthenticated: true,
      });

      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setEmployee(null);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('setToken', () => {
    it('should set token', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setToken(mockToken);
      });

      expect(result.current.token).toBe(mockToken);
    });

    it('should clear token when null is provided', () => {
      useAuthStore.setState({
        token: mockToken,
      });

      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setToken(null);
      });

      expect(result.current.token).toBeNull();
    });
  });

  describe('logout', () => {
    it('should clear user and token', () => {
      useAuthStore.setState({
        user: mockEmployee,
        token: mockToken,
        isAuthenticated: true,
      });

      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.logout();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });
});
