'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import type { User } from '@/types';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  type AuthInput,
  type RegisterInput,
} from '@/lib/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: AuthInput) => Promise<User>;
  register: (data: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async (): Promise<User | null> => {
    try {
      const response = await getCurrentUser();
      const currentUser = response.data.user;
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    let ignore = false;
    getCurrentUser()
      .then((res) => {
        if (!ignore) setUser(res.data.user);
      })
      .catch(() => {
        if (!ignore) setUser(null);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const login = async (data: AuthInput): Promise<User> => {
    await loginUser(data);
    const meResponse = await getCurrentUser();
    const loggedInUser = meResponse.data.user;
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (data: RegisterInput): Promise<User> => {
    await registerUser(data);
    const meResponse = await getCurrentUser();
    const registeredUser = meResponse.data.user;
    setUser(registeredUser);
    return registeredUser;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
