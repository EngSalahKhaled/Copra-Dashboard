import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  username: string;
  name: string;
  role: string;
  permissions: any;
  avatar?: string | null;
  phone?: string | null;
  bio?: string | null;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  updateUser: (user: Partial<User>) => void;
  clearAuth: () => void;
}

// Initial state load from localStorage
const storedUser = localStorage.getItem('erp_user');
const storedAccess = localStorage.getItem('erp_access_token');
const storedRefresh = localStorage.getItem('erp_refresh_token');

export const useAuthStore = create<AuthState>((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  accessToken: storedAccess || null,
  refreshToken: storedRefresh || null,
  isAuthenticated: !!storedAccess,
  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('erp_user', JSON.stringify(user));
    localStorage.setItem('erp_access_token', accessToken);
    localStorage.setItem('erp_refresh_token', refreshToken);
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },
  updateUser: (updatedFields) => {
    set((state) => {
      if (!state.user) return state;
      const newUser = { ...state.user, ...updatedFields };
      localStorage.setItem('erp_user', JSON.stringify(newUser));
      return { user: newUser };
    });
  },
  clearAuth: () => {
    localStorage.removeItem('erp_user');
    localStorage.removeItem('erp_access_token');
    localStorage.removeItem('erp_refresh_token');
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  }
}));
