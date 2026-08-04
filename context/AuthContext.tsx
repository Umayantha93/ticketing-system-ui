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

/** Keep client auth user complete — especially `role` after register. */
function normalizeUser(user: Partial<User> & Pick<User, 'email'>): User {
  return {
    id: user.id ?? 0,
    name: user.name ?? user.email.split('@')[0],
    email: user.email,
    phone_number: user.phone_number ?? null,
    service_name: user.service_name,
    bank_name: user.bank_name,
    bank_branch: user.bank_branch,
    bank_account_name: user.bank_account_name,
    bank_account_number: user.bank_account_number,
    google_id: user.google_id,
    // Registration creates passengers; never leave role undefined in UI state.
    role: user.role ?? 'passenger',
  };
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
        const parsed = JSON.parse(userStr) as Partial<User> & Pick<User, 'email'>;
        const user = normalizeUser(parsed);
        localStorage.setItem('auth_user', JSON.stringify(user));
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
    const rawUser = (res.data as { token: string; user?: User }).user;

    const user = normalizeUser(
      rawUser ?? {
        email,
        name: email.split('@')[0],
        phone_number: '',
        role: 'passenger',
      }
    );

    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', user, token });
    return user;
  }, []);

  const register = useCallback(async (data: RegisterData): Promise<void> => {
    const res = await authApi.register(data);
    const { token, user: rawUser } = res.data as { token: string; user?: User };
    const user = normalizeUser(
      rawUser ?? {
        email: data.email,
        name: data.name,
        phone_number: data.phone_number,
        role: 'passenger',
      }
    );
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', user, token });
  }, []);

  const signInWithGoogle = useCallback(async (idToken: string): Promise<User> => {
    const res = await authApi.googleSignIn(idToken);
    const { token, user: rawUser } = res.data as { token: string; user: User };
    const user = normalizeUser(rawUser);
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
