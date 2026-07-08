'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import type { User, AuthState } from '@/types';

type Action =
  | { type: 'LOGIN'; user: User; token: string }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; loading: boolean };

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterData) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<User>;
  logout: () => void;
}

interface RegisterData {
  name: string;
  email: string;
  phone_number: string;
  password: string;
  password_confirmation: string;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
};

function authReducer(state: AuthState, action: Action): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.user,
        token: action.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'LOGOUT':
      return { user: null, token: null, isAuthenticated: false, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.loading };
    default:
      return state;
  }
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const router = useRouter();

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userStr = localStorage.getItem('auth_user');
    if (token && userStr) {
      try {
        const user: User = JSON.parse(userStr);
        dispatch({ type: 'LOGIN', user, token });
      } catch {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        dispatch({ type: 'SET_LOADING', loading: false });
      }
    } else {
      dispatch({ type: 'SET_LOADING', loading: false });
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const res = await authApi.login({ email, password });
    const { token } = res.data;

    // Decode user from response or fetch from /user endpoint
    // For now, parse from token or use returned data
    // The backend returns token + optional user info
    // We'll store what we get and supplement with register data
    const rawUser = (res.data as { token: string; user?: User }).user;

    // If backend doesn't return full user, create minimal object
    const user: User = rawUser ?? {
      id: 0,
      name: email.split('@')[0],
      email,
      phone_number: '',
      role: 'passenger',
    };

    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', user, token });
    return user;
  }, []);

  const register = useCallback(async (data: RegisterData): Promise<void> => {
    const res = await authApi.register(data);
    const { token, user } = res.data as { token: string; user: User };
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', user, token });
  }, []);

  const signInWithGoogle = useCallback(async (idToken: string): Promise<User> => {
    const res = await authApi.googleSignIn(idToken);
    const { token, user } = res.data as { token: string; user: User };
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', user, token });
    return user;
  }, []);

  const logout = useCallback(() => {
    authApi.logout().catch(() => {}); // fire and forget
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    dispatch({ type: 'LOGOUT' });
    router.push('/');
  }, [router]);

  return (
    <AuthContext.Provider value={{ ...state, login, register, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
