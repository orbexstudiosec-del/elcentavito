'use client';
import { create } from 'zustand';
import { authApi } from '@/lib/api';
import { resetSocket } from '@/lib/socket';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  setCoins: (coins: number) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  loading: false,

  login: async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token, user } = res.data;
    localStorage.setItem('token', token);
    set({ token, user });
  },

  register: async (email, username, password) => {
    const res = await authApi.register({ email, username, password });
    const { token, user } = res.data;
    localStorage.setItem('token', token);
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('token');
    resetSocket();
    set({ user: null, token: null });
  },

  fetchMe: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      set({ loading: true });
      const res = await authApi.me();
      set({ user: res.data, token, loading: false });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, token: null, loading: false });
    }
  },

  setCoins: (coins) => {
    const user = get().user;
    if (user) set({ user: { ...user, coins } });
  },
}));
