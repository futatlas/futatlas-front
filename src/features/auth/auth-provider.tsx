import type { LoginLocalPayload, RegisterLocalInput, UserProfile } from '@futatlas/libs/contracts';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AuthContext, AuthContextValue, AuthStatus } from './auth-context';
import { clearAccessToken, setAccessToken, subscribeUnauthorized } from './auth-session-store';
import { api, refreshAccessToken } from '@/app/api';

export interface AuthProviderProps {
  readonly children: ReactNode;
  readonly initialUser?: UserProfile | null;
  readonly skipBootstrap?: boolean;
}

export function AuthProvider({ children, initialUser, skipBootstrap = false }: AuthProviderProps) {
  const queryClient = useQueryClient();

  const hasInitialUser = initialUser !== undefined;
  const [user, setUser] = useState<UserProfile | null>(initialUser ?? null);
  const [status, setStatus] = useState<AuthStatus>(() => {
    if (hasInitialUser) {
      return initialUser ? 'authenticated' : 'unauthenticated';
    }
    return skipBootstrap ? 'unauthenticated' : 'loading';
  });

  const resetLocalSession = useCallback(() => {
    clearAccessToken();
    setUser(null);
    setStatus('unauthenticated');
    queryClient.clear();
  }, [queryClient]);

  const hydrateProfileFromToken = useCallback(async (accessToken: string): Promise<UserProfile> => {
    setAccessToken(accessToken);
    try {
      const profile = await api.iam.getMe();
      setUser(profile);
      setStatus('authenticated');
      return profile;
    } catch (error) {
      clearAccessToken();
      setUser(null);
      setStatus('unauthenticated');
      throw error;
    }
  }, []);

  const refreshSession = useCallback(async (): Promise<UserProfile | null> => {
    const nextToken = await refreshAccessToken();

    if (!nextToken) {
      setUser(null);
      setStatus('unauthenticated');
      return null;
    }

    try {
      const profile = await api.iam.getMe();
      setUser(profile);
      setStatus('authenticated');
      return profile;
    } catch {
      clearAccessToken();
      setUser(null);
      setStatus('unauthenticated');
      return null;
    }
  }, []);

  const login = useCallback(
    async (payload: LoginLocalPayload): Promise<UserProfile> => {
      const tokens = await api.iam.login(payload);
      return hydrateProfileFromToken(tokens.accessToken);
    },
    [hydrateProfileFromToken],
  );

  const register = useCallback(
    async (payload: RegisterLocalInput): Promise<UserProfile> => {
      const tokens = await api.iam.register(payload);
      return hydrateProfileFromToken(tokens.accessToken);
    },
    [hydrateProfileFromToken],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await api.iam.logout();
    } finally {
      resetLocalSession();
    }
  }, [resetLocalSession]);

  useEffect(() => {
    return subscribeUnauthorized(resetLocalSession);
  }, [resetLocalSession]);

  useEffect(() => {
    if (hasInitialUser || skipBootstrap) {
      return;
    }

    let isCancelled = false;

    async function bootstrapSession() {
      const nextToken = await refreshAccessToken();

      if (isCancelled) {
        return;
      }

      if (!nextToken) {
        setUser(null);
        setStatus('unauthenticated');
        return;
      }

      try {
        const profile = await api.iam.getMe();
        if (!isCancelled) {
          setUser(profile);
          setStatus('authenticated');
        }
      } catch {
        clearAccessToken();
        if (!isCancelled) {
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    }

    void bootstrapSession();

    return () => {
      isCancelled = true;
    };
  }, [hasInitialUser, skipBootstrap]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      isAuthenticated: status === 'authenticated' && user !== null,
      login,
      register,
      logout,
      refreshSession,
    }),
    [status, user, login, register, logout, refreshSession],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}
