import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  username: string;
  name: string;
  role: string;
  permissions: any;
  companyId?: string | null;
  avatar?: string | null;
  phone?: string | null;
  bio?: string | null;
  assignedTreasuries?: string[];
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

// Safe localStorage helpers — no-op on the server
function getLocalItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try { return localStorage.getItem(key); } catch { return null; }
}
function setLocalItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(key, value); } catch { /* ignore */ }
}
function removeLocalItem(key: string): void {
  if (typeof window === 'undefined') return;
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}

export const useAuthStore = create<AuthState>((set) => ({
  // Always start with null on both server and client (prevents hydration mismatch).
  // The UI can call a client-side rehydrate if needed.
  user:            null,
  accessToken:     null,
  refreshToken:    null,
  isAuthenticated: false,

  setAuth: (user, accessToken, refreshToken) => {
    setLocalItem('erp_user',          JSON.stringify(user));
    setLocalItem('erp_access_token',  accessToken);
    setLocalItem('erp_refresh_token', refreshToken);
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },

  updateUser: (updatedFields) => {
    set((state) => {
      if (!state.user) return state;
      const newUser = { ...state.user, ...updatedFields };
      setLocalItem('erp_user', JSON.stringify(newUser));
      return { user: newUser };
    });
  },

  clearAuth: () => {
    removeLocalItem('erp_user');
    removeLocalItem('erp_access_token');
    removeLocalItem('erp_refresh_token');
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },
}));

/**
 * Call this once on the client (e.g. in a top-level useEffect) to restore
 * the auth session from localStorage after the initial hydration.
 */
export function rehydrateAuth(store: ReturnType<typeof useAuthStore.getState>) {
  const raw         = getLocalItem('erp_user');
  const accessToken = getLocalItem('erp_access_token');
  const refreshToken= getLocalItem('erp_refresh_token');
  if (raw && accessToken) {
    try {
      const user = JSON.parse(raw) as User;
      useAuthStore.setState({ user, accessToken, refreshToken, isAuthenticated: true });
    } catch { /* corrupted — ignore */ }
  }
}
