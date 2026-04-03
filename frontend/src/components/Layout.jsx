import { Outlet } from 'react-router-dom';
import Navigation from './Navigation';
import FloatingAddButton from './FloatingAddButton';

export default function Layout() {
  return (
    <>
      {/* ═══════════════════════════════
          MOBILE  (< md): Phone frame
          ═══════════════════════════════ */}
      <div className="flex md:hidden justify-center w-full min-h-screen bg-slate-50">
        <div className="w-full max-w-md h-[100dvh] flex flex-col relative bg-white shadow-2xl overflow-hidden sm:border-x border-slate-200">
          <main className="flex-1 w-full overflow-y-auto overflow-x-hidden relative z-10 scroll-smooth no-scrollbar" style={{ paddingBottom: '90px' }}>
            <Outlet />
          </main>
          <FloatingAddButton />
          <div className="absolute bottom-0 w-full z-[60] bg-white/90 backdrop-blur-lg border-t border-slate-100">
            <Navigation />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════
          DESKTOP (md+): Sidebar layout
          ═══════════════════════════════ */}
      <div className="hidden md:flex w-full min-h-screen bg-slate-100">
        {/* Sidebar */}
        <aside className="w-[260px] xl:w-[280px] shrink-0 h-screen sticky top-0 bg-white border-r border-slate-200 flex flex-col shadow-sm z-50">
          <Navigation desktop />
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth min-h-screen">
          {/* Top header bar */}
          <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-400 tracking-widest uppercase">ExpenseTrack</h2>
            <FloatingAddButton desktopMode />
          </div>

          {/* Page content */}
          <div className="max-w-6xl mx-auto px-8 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
}
