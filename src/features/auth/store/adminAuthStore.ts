import { create } from 'zustand';
import { authService } from '@/features/auth/api';
import { toApiError } from '@/shared/lib/api';
import type { User } from '@/features/auth/types';

type Status = 'unknown' | 'checking' | 'authed' | 'anon';

interface AdminAuthState {
  admin: User | null;
  status: Status;
}

interface AdminAuthActions {
  checkSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAdminAuthStore = create<AdminAuthState & AdminAuthActions>()((set, get) => ({
  admin: null,
  status: 'unknown',

  checkSession: async () => {
    if (get().status === 'checking') return;
    set({ status: 'checking' });

    try {
      const res = await authService.adminMe();
      set({ admin: res.data.user, status: 'authed' });
    } catch {
      set({ admin: null, status: 'anon' });
    }
  },

  login: async (email, password) => {
    try {
      const res = await authService.adminLogin({ email, password });
      set({ admin: res.data.user, status: 'authed' });
    } catch (err) {
      set({ admin: null, status: 'anon' });
      throw toApiError(err, 'Could not sign in. Please try again.');
    }
  },

  logout: async () => {
    try {
      await authService.adminLogout();
    } catch {
      // The cookie is cleared server-side on a best-effort basis; either way the
      // local state goes to anon so the gate redirects.
    }
    set({ admin: null, status: 'anon' });
  },
}));
