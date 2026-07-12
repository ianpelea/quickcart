'use client';

// Tracks the local auth session (JWT issued by our backend) and exposes helpers
// for sign in/up/out. The token is persisted to localStorage and attached to
// authenticated backend requests.

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as apiLogin, register as apiRegister } from '@/lib/api';
import { AuthUser } from '@/lib/types';

interface Session {
  access_token: string;
}

interface StoredAuth {
  token: string;
  user: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
}

const STORAGE_KEY = 'quickcart.auth';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore any persisted session on first load.
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setAuth(JSON.parse(raw) as StoredAuth);
    } catch {
      /* ignore malformed storage */
    }
    setLoading(false);
  }, []);

  function persist(next: StoredAuth | null) {
    setAuth(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore storage errors */
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user: auth?.user ?? null,
      session: auth ? { access_token: auth.token } : null,
      loading,
      async signIn(email, password) {
        const { token, user } = await apiLogin(email, password);
        persist({ token, user });
      },
      async signUp(email, password) {
        const { token, user } = await apiRegister(email, password);
        persist({ token, user });
        // Local auth signs the user in immediately — no email confirmation step.
        return { needsConfirmation: false };
      },
      async signOut() {
        persist(null);
      },
    }),
    [auth, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
