import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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

export function AuthProvider({
  children,
  initialToken = null,
  initialUser = null,
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(initialUser);
  const [token, setToken] = useState<string | null>(initialToken);
  // Render immediately (server: no async work; client: hydration happens in effect).
  const [isLoading, setIsLoading] = useState(false);

  // Client-only hydration from localStorage when the server did not provide auth state.
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (!token && storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        setToken(storedToken);
      }
    }
    setIsLoading(false);
  }, [token]);

  const login = (newToken: string, newUser: User) => {
    // Persist for client-side hydration + set cookie for SSR server to read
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

  if (isLoading) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading, isAuthenticated }}>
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
