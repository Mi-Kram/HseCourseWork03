import { create } from 'zustand';
import { LoginResponse, TokenPair } from '@/entities/auth/model/types';
import { User } from '@/entities/user/model/types';
import { authApi } from '@/entities/auth/api/authApi';

type AuthStatus = 'unknown' | 'guest' | 'authenticated';

type AuthState = {
  status: AuthStatus;
  user: User | null;
  roles: string[];
  token: TokenPair | null;

  setLoginResponse: (payload: LoginResponse) => void;
  setToken: (token: TokenPair) => void;
  logout: () => void;
  bootstrap: () => Promise<void>;
};

const LS_TOKEN = 'edu.token';

function readToken(): TokenPair | null {
  try {
    const raw = localStorage.getItem(LS_TOKEN);
    if (!raw) return null;
    return JSON.parse(raw) as TokenPair;
  } catch {
    return null;
  }
}

function writeToken(token: TokenPair | null) {
  if (!token) localStorage.removeItem(LS_TOKEN);
  else localStorage.setItem(LS_TOKEN, JSON.stringify(token));
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'unknown',
  user: null,
  roles: [],
  token: null,

  setLoginResponse: (payload) => {
    writeToken(payload.token);
    set({
      status: 'authenticated',
      user: payload.user,
      roles: payload.roles ?? [],
      token: payload.token
    });
  },

  setToken: (token) => {
    writeToken(token);
    set({ token });
  },

  logout: () => {
    writeToken(null);
    set({ status: 'guest', user: null, roles: [], token: null });
  },

  bootstrap: async () => {
    set({ status: 'unknown' });
    const token = readToken();

    if (!token) {
      set({ status: 'guest', user: null, roles: [], token: null });
      return;
    }

    // Сохраняем токен, чтобы запрос /me ушёл с access_token
    set({ token });

    try {
      const me = await authApi.me();
      set({
        status: 'authenticated',
        user: me.user,
        roles: me.roles ?? []
      });
    } catch (_) {
      get().logout();
    }
  }
}));
