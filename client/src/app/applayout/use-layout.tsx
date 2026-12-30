/**
 * App layout logic — AuthProvider and useAuth hook.
 *
 * Migrated from client/src/context/AuthContext.tsx.
 * SSR-safe: accepts initialToken/initialUser from the SSR server,
 * falls back to localStorage on the client only.
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';

export type UserRole = 'employer' | 'employee';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  employee_id?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthProviderProps {
  children: ReactNode;
  /** Token injected by the SSR server on first render (from cookie). */
  initialToken?: string | null;
  /** User injected by the SSR server on first render (resolved from cookie). */
  initialUser?: any | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Read initial auth state from SSR-provided props, falling back to localStorage on the client.
// This keeps SSR hydration in sync and avoids a loading flash on page load.
function readInitialToken(initialToken: string | null): string | null {
  if (initialToken) return initialToken;
  if (typeof document !== 'undefined') {
    try {
      return localStorage.getItem('token');
    } catch {
      return null;
    }
  }
  return null;
}

function readInitialUser(initialUser: any | null): any | null {
  if (initialUser) return initialUser;
  if (typeof document !== 'undefined') {
    try {
      const stored = localStorage.getItem('user');
      if (stored) return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

export function AuthProvider({
  children,
  initialToken = null,
  initialUser = null,
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => readInitialUser(initialUser));
  const [token, setToken] = useState<string | null>(() => readInitialToken(initialToken));

  // Persist token to localStorage when it arrives from SSR props but localStorage is empty.
  useEffect(() => {
    if (token && typeof document !== 'undefined') {
      try {
        if (!localStorage.getItem('token')) {
          localStorage.setItem('token', token);
        }
        if (!localStorage.getItem('user') && initialUser) {
          localStorage.setItem('user', JSON.stringify(initialUser));
        }
      } catch {}
    }
  }, [token, initialUser]);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    if (typeof document !== 'undefined') {
      document.cookie = `token=${newToken}; path=/; Max-Age=${60 * 60 * 24 * 7}`;
    }
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (typeof document !== 'undefined') {
      document.cookie = 'token=; Max-Age=0; path=/';
    }
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading: false, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
