import React, { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser, loginWithCredentials, logoutSession } from '../api/auth';
import { onUnauthorized } from '../api/client';
import { Employee } from '../types';

interface AuthContextValue {
  user: Employee | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Employee>;
  updateUser: (nextUser: Employee) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Employee | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onUnauthorized(() => setUser(null));

    getCurrentUser()
      .then((me) => setUser(me))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    const res = await loginWithCredentials(email, password);
    setUser(res.user);
    return res.user;
  };

  const updateUser = (nextUser: Employee) => {
    setUser(nextUser);
  };

  const logout = () => {
    void logoutSession().catch(() => undefined);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
