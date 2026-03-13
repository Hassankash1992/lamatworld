'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { User, AuthSession, LoginCredentials } from '@/types';
import { getAuthProvider } from '@/lib/data/provider';

interface AuthContextType {
  user: User | null;
  session: AuthSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const authProvider = getAuthProvider();
        const existingSession = await authProvider.getSession();
        if (existingSession) {
          setSession(existingSession);
          setUser(existingSession.user);
        }
      } catch (err) {
        console.error('Session check failed:', err);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  // Check for session expiry on an interval
  useEffect(() => {
    if (!session || !session.expires_at) return;

    const interval = setInterval(() => {
      const isExpired = new Date() > new Date(session.expires_at);
      if (isExpired) {
        logout();
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [session]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const authProvider = getAuthProvider();
    const result = await authProvider.login(credentials);
    if (result.success && result.data) {
      setSession(result.data);
      setUser(result.data.user);
      return { success: true };
    }
    return { success: false, error: result.error || 'حدث خطأ أثناء تسجيل الدخول' };
  }, []);

  const logout = useCallback(async () => {
    const authProvider = getAuthProvider();
    await authProvider.logout();
    setSession(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser: Partial<User>) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const newUser = { ...prevUser, ...updatedUser };
      
      // Update session if needed
      setSession((prevSession) => {
        if (!prevSession) return null;
        const newSession = { ...prevSession, user: newUser };
        
        // Sync with browser localStorage for mock provider
        if (typeof window !== 'undefined') {
          const storedSession = localStorage.getItem('LAMAT_AUTH_SESSION');
          if (storedSession) {
            try {
              const parsed = JSON.parse(storedSession);
              parsed.user = newUser;
              localStorage.setItem('LAMAT_AUTH_SESSION', JSON.stringify(parsed));
            } catch(e) {}
          }
        }
        
        return newSession;
      });
      
      return newUser;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
