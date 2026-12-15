import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as authService from '../services/authService';
import { getErrorMessage } from '../services/errors';
import type { AuthSession, Credentials } from '../types/auth';
import type { OperationResult } from '../types/common';

interface AuthState {
  session: AuthSession | null;
  login: (credentials: Credentials) => Promise<OperationResult>;
  logout: () => void;
}

/**
 * Global state: the session is needed by the navbar, route guards and many pages.
 * It is persisted in sessionStorage so a refresh keeps the user signed in, but the
 * session ends when the tab closes. See the README for the XSS trade-offs.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,

      login: async (credentials) => {
        try {
          const session = await authService.login(credentials);
          set({ session });
          return { ok: true };
        } catch (error) {
          return { ok: false, message: getErrorMessage(error) };
        }
      },

      logout: () => set({ session: null }),
    }),
    {
      name: 'library-session',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ session: state.session }),
    },
  ),
);

/** True only when a session exists and its token has not expired. */
export const selectIsAuthenticated = (state: AuthState): boolean =>
  state.session !== null && state.session.expiresAt > Date.now();
