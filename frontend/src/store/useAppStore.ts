import { create } from 'zustand';
import type { User } from '../types';
import { useCategoryStore } from './useCategoryStore';

interface AppState {
  user: User | null;
  token: string | null;
  hydrate: () => void;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isServerAwake: boolean;
  setServerAwake: (status: boolean) => void;
}

// localStorage only exists in the browser, so state starts empty and is
// filled by hydrate() (called once from app/providers.jsx after mount).
export const useAppStore = create<AppState>((set) => ({
  user: null,
  token: null,
  hydrate: () => {
    let user: User | null = null;
    try {
      user = JSON.parse(localStorage.getItem('user') ?? 'null');
    } catch {
      user = null;
    }
    set({ user, token: localStorage.getItem('token') || null });
  },
  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    useCategoryStore.getState().clear();
    set({ user: null, token: null });
  },
  isServerAwake: true,
  setServerAwake: (status) => set({ isServerAwake: status }),
}));
