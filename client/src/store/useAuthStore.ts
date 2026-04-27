import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface Employee {
  employeeId: string;
  email: string;
}

interface AuthState {
  user: Employee | null;
  token: string | null;
  isAuthenticated: boolean;
  logout: () => void;
  setEmployee: (user: Employee | null) => void;
  setToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      setEmployee: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
