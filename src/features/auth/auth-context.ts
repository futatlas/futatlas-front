import type { LoginLocalPayload, RegisterLocalInput, UserProfile } from '@futatlas/libs/contracts';
import { createContext, useContext } from 'react';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  readonly status: AuthStatus;
  readonly user: UserProfile | null;
  readonly isAuthenticated: boolean;
  login(payload: LoginLocalPayload): Promise<UserProfile>;
  register(payload: RegisterLocalInput): Promise<UserProfile>;
  logout(): Promise<void>;
  refreshSession(): Promise<UserProfile | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
