'use client';


import Navigation from './Navigation';
import FloatingAddButton from './FloatingAddButton';
import ThemeToggle from './ThemeToggle';
import { User } from 'lucide-react';
import Link from 'next/link';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* ═══════════════════════════════
          MOBILE  (< md): Phone frame
          ═══════════════════════════════ */}
      <div className="flex md:hidden justify-center w-full min-h-screen bg-slate-50 dark:bg-gray-950">
        <div className="w-full max-w-md h-[100dvh] flex flex-col relative bg-white dark:bg-gray-900 shadow-2xl overflow-hidden sm:border-x border-slate-200 dark:border-gray-800">

          {/* ── Mobile Top Header ── */}
          <div
            className="flex-shrink-0 flex items-center justify-between px-5 pb-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-slate-100 dark:border-gray-800 z-30"
            style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
                <span className="text-white text-xs font-black">ET</span>
              </div>
              <span className="text-sm font-extrabold text-slate-800 dark:text-white">ExpenseTrack</span>
            </div>
            {/* Top-Right Actions for Mobile */}
            <div className="flex items-center gap-1">
              <ThemeToggle buttonSize="w-8 h-8" iconSize="w-4 h-4" rounded="rounded-full" />
              <Link
                href="/account"
                className="w-8 h-8 flex items-center justify-center text-slate-500 bg-slate-100 dark:bg-gray-800 dark:text-gray-300 rounded-full active:scale-95 transition-all"
              >
                <User className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <main
            className="flex-1 w-full overflow-y-auto overflow-x-hidden relative z-10 scroll-smooth no-scrollbar"
            style={{ paddingBottom: 'max(calc(env(safe-area-inset-bottom) + 90px), 110px)' }}
          >
            {children}
          </main>

          <FloatingAddButton />

          <div
            className="absolute bottom-0 w-full z-[60] bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-t border-slate-100 dark:border-gray-800"
            style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}
          >
            <Navigation />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════
          DESKTOP (md+): Sidebar layout
          ═══════════════════════════════ */}
      <div className="hidden md:flex w-full h-screen overflow-hidden bg-slate-100 dark:bg-gray-950">
        {/* Sidebar - stays fixed because parent is h-screen */}
        <aside className="w-[260px] xl:w-[280px] shrink-0 h-full bg-white dark:bg-gray-900 border-r border-slate-200 dark:border-gray-800 flex flex-col shadow-sm z-30">
          <Navigation desktop />
        </aside>

        {/* Right Side: Header + Scrollable Content */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Top header bar - fixed, never scrolls */}
          <div className="flex-shrink-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-slate-200 dark:border-gray-800 px-8 py-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-400 dark:text-gray-500 tracking-widest uppercase">ExpenseTrack</h2>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link
                href="/account"
                className="w-10 h-10 flex items-center justify-center text-slate-500 bg-slate-100 dark:bg-gray-800 dark:text-gray-300 rounded-full hover:bg-slate-200 dark:hover:bg-gray-700 transition-all"
                title="Account Settings"
              >
                <User className="w-5 h-5" />
              </Link>
              <FloatingAddButton desktopMode />
            </div>
          </div>

          {/* Page content - only this area scrolls */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth">
            <div className="max-w-6xl mx-auto px-8 py-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

