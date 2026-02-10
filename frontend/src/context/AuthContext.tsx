import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import { getProfile, refresh, logout as logoutApi } from '../api/auth';
import { setTokenGetter, setOnRefresh } from '../api/client';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshPromiseRef = useRef<Promise<{ accessToken: string; user: User } | null> | null>(null);

  const setToken = useCallback((newToken: string | null) => {
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    setTokenState(newToken);
  }, []);

  const signIn = useCallback((newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  }, [setToken]);

  const signOut = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
  }, [setToken]);

  const tryRefresh = useCallback(async (): Promise<{ accessToken: string; user: User } | null> => {
    if (refreshPromiseRef.current) return refreshPromiseRef.current;
    const p = refresh()
      .then((r) => {
        setToken(r.accessToken);
        setUser(r.user);
        localStorage.setItem(USER_KEY, JSON.stringify(r.user));
        return r;
      })
      .catch(() => {
        setToken(null);
        setUser(null);
        return null;
      })
      .finally(() => {
        refreshPromiseRef.current = null;
      });
    refreshPromiseRef.current = p;
    return p;
  }, [setToken]);

  useEffect(() => {
    setTokenGetter(() => token);
  }, [token]);

  useEffect(() => {
    setOnRefresh(() => tryRefresh());
    return () => setOnRefresh(null);
  }, [tryRefresh]);

  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) {
      tryRefresh().finally(() => setIsLoading(false));
      return;
    }
    setTokenState(stored);
    const storedUser = localStorage.getItem(USER_KEY);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // ignore
      }
    }
    getProfile(stored)
      .then((profile) => {
        setUser(profile);
        localStorage.setItem(USER_KEY, JSON.stringify(profile));
      })
      .catch(() => tryRefresh())
      .finally(() => setIsLoading(false));
  }, [tryRefresh]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
