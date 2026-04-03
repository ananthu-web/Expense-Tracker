import { Outlet } from 'react-router-dom';
import Navigation from './Navigation';

export default function Layout() {
  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-slate-900 text-slate-50 relative overflow-hidden">
      
      {/* Background ambient light */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none -translate-x-1/2 -translate-y-1/2"></div>
      
      {/* Mobile Sidebar Ordering: md:order-1 (Left), Main: md:order-2 (Right). On mobile, Main: order-1 (Top), Sidebar: order-2 (Bottom) */}
      
      <main className="flex-1 w-full order-1 md:order-2 overflow-y-auto relative z-10 scroll-smooth">
        <div className="max-w-[1400px] mx-auto min-h-full px-4 pt-6 pb-[120px] md:p-10 md:pb-10">
          <Outlet />
        </div>
      </main>

      <div 
        className="fixed bottom-0 w-full md:relative md:w-[280px] shrink-0 z-[60] order-2 md:order-1 border-t md:border-t-0 md:border-r border-slate-700/50 bg-slate-900 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] md:shadow-2xl"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}
      >
        <Navigation />
      </div>

    </div>
  );
}
