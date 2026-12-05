'use client';

import { Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore';

export default function ThemeToggle({ className = '', buttonSize = 'w-10 h-10', iconSize = 'w-[18px] h-[18px]', rounded = 'rounded-2xl' }) {
  const { isDark, toggleTheme } = useThemeStore();

  return (
    <button
      id="theme-toggle"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`
        relative flex items-center justify-center
        bg-slate-100 hover:bg-slate-200
        dark:bg-gray-800 dark:hover:bg-gray-700
        text-slate-500 dark:text-yellow-400
        border border-slate-200 dark:border-gray-700
        shadow-sm transition-all duration-300
        active:scale-90 cursor-pointer
        ${buttonSize} ${rounded} ${className}
      `}
    >
      <span
        className="absolute transition-all duration-300"
        style={{
          opacity: isDark ? 0 : 1,
          transform: isDark ? 'rotate(90deg) scale(0.5)' : 'rotate(0deg) scale(1)',
        }}
      >
        <Sun className={iconSize} />
      </span>
      <span
        className="absolute transition-all duration-300"
        style={{
          opacity: isDark ? 1 : 0,
          transform: isDark ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.5)',
        }}
      >
        <Moon className={iconSize} />
      </span>
    </button>
  );
}
