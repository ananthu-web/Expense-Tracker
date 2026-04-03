import { create } from 'zustand';

// Apply theme to <html> element and persist to localStorage
const applyTheme = (dark) => {
  if (dark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  localStorage.setItem('theme', dark ? 'dark' : 'light');
};

// Read saved preference (or system preference) on startup
const getInitialDark = () => {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  // Fall back to system preference
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const initialDark = getInitialDark();
applyTheme(initialDark); // Apply immediately before React renders to avoid flicker

export const useThemeStore = create((set) => ({
  isDark: initialDark,
  toggleTheme: () =>
    set((state) => {
      const next = !state.isDark;
      applyTheme(next);
      return { isDark: next };
    }),
}));
