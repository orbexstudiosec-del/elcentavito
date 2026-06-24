'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const store = useAuthStore();

  useEffect(() => {
    if (!store.user && typeof window !== 'undefined' && localStorage.getItem('token')) {
      store.fetchMe();
    }
  }, []);

  return store;
}
