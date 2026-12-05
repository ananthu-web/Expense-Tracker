import { create } from 'zustand';

interface ThemeState {
  isDark: boolean;
  hydrate: () => void;
  toggleTheme: () => void;
}

// Apply theme to <html> element and persist to localStorage
const applyTheme = (dark: boolean) => {
  document.documentElement.classList.toggle('dark', dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
};

const getInitialDark = () => {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

// Browser-only APIs are used inside hydrate()/toggleTheme, never at import time,
// so this module is safe to load during server rendering.
export const useThemeStore = create<ThemeState>((set) => ({
  isDark: false,
  hydrate: () => {
    const dark = getInitialDark();
    applyTheme(dark);
    set({ isDark: dark });
  },
  toggleTheme: () =>
    set((state) => {
      const next = !state.isDark;
      applyTheme(next);
      return { isDark: next };
    }),
}));
