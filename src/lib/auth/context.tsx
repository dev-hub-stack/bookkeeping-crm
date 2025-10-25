'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, LoginCredentials, ResetPasswordRequest, ResetPasswordConfirm, AccountSetup } from './types';
import { MockAuthService } from './mock-auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  requestPasswordReset: (request: ResetPasswordRequest) => Promise<void>;
  confirmPasswordReset: (request: ResetPasswordConfirm) => Promise<void>;
  setupAccount: (token: string, setup: AccountSetup) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Only run auth check after component is mounted (client-side)
    if (!mounted) return;

    const initAuth = async () => {
      try {
        if (MockAuthService.isAuthenticated()) {
          const currentUser = MockAuthService.getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
          }
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        // Clear invalid tokens
        await MockAuthService.logout();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [mounted]);

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await MockAuthService.login(credentials);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await MockAuthService.logout();
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if API call fails
      setUser(null);
    }
  };

  const requestPasswordReset = async (request: ResetPasswordRequest) => {
    await MockAuthService.requestPasswordReset(request);
  };

  const confirmPasswordReset = async (request: ResetPasswordConfirm) => {
    await MockAuthService.confirmPasswordReset(request);
  };

  const setupAccount = async (token: string, setup: AccountSetup) => {
    try {
      const response = await MockAuthService.setupAccount(token, setup);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    requestPasswordReset,
    confirmPasswordReset,
    setupAccount,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}