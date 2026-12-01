import React, { createContext, useContext, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export interface User {
  id: number;
  full_name: string;
  email: string;
  aadhaar_number?: string;
  city_ward?: string;
  avatar_url?: string;
  is_verified: boolean;
  created_at?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register', nextPath?: string) => void;
  closeAuthModal: () => void;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readUser = (): User | null => {
  try {
    const value = localStorage.getItem('jansetu_user');
    return value ? JSON.parse(value) : null;
  } catch {
    localStorage.removeItem('jansetu_user');
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(readUser);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('jansetu_token'));
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  const openAuthModal = useCallback(
    (tab: 'login' | 'register' = 'login', nextPath?: string) => {
      setAuthModalTab(tab);
      const currentIsAuth =
        location.pathname.startsWith('/auth') ||
        location.pathname.startsWith('/login') ||
        location.pathname.startsWith('/register');
      const targetNext = nextPath ?? (currentIsAuth ? '/' : location.pathname);
      const params = new URLSearchParams();
      params.set('mode', tab);
      if (targetNext && targetNext !== '/') {
        params.set('next', targetNext);
      }
      navigate(`/auth?${params.toString()}`);
    },
    [location.pathname, navigate]
  );

  const closeAuthModal = useCallback(() => {
    if (location.pathname.startsWith('/auth') || location.pathname.startsWith('/login') || location.pathname.startsWith('/register')) {
      navigate('/');
    }
  }, [location.pathname, navigate]);

  const login = useCallback((newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('jansetu_token', newToken);
    localStorage.setItem('jansetu_user', JSON.stringify(newUser));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('jansetu_token');
    localStorage.removeItem('jansetu_user');
    localStorage.removeItem('jansetu_admin_auth');
  }, []);

  const updateUser = useCallback((u: User) => {
    setUser(u);
    localStorage.setItem('jansetu_user', JSON.stringify(u));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isAuthModalOpen: false,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
