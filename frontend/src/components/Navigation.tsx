'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, PieChart, Calendar as CalendarIcon, LogOut, Receipt, TrendingUp, User } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';


// Same API as react-router's NavLink (render-prop className/children, `end`),
// built on Next.js Link + usePathname.
interface NavLinkProps {
  to: string;
  end?: boolean;
  className: string | ((state: { isActive: boolean }) => string);
  children: React.ReactNode | ((state: { isActive: boolean }) => React.ReactNode);
}

function NavLink({ to, end = false, className, children }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = end ? pathname === to : pathname === to || pathname.startsWith(to + '/');
  return (
    <Link href={to} className={typeof className === 'function' ? className({ isActive }) : className}>
      {typeof children === 'function' ? children({ isActive }) : children}
    </Link>
  );
}

const links = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Transactions', path: '/transactions', icon: Receipt },
  { name: 'Analytics', path: '/analytics', icon: TrendingUp },
  { name: 'Calendar', path: '/calendar', icon: CalendarIcon },
];

/* ─── Mobile Bottom Tab Bar ─────────────────────────── */
function MobileNav() {
  const leftLinks = [links[0], links[1]]; // Dash, Trans
  const rightLinks = [links[2], links[3]]; // Analytics, Cal

  const renderLink = (link: (typeof links)[number]) => {
    const Icon = link.icon;
    return (
      <NavLink
        key={link.name}
        to={link.path}
        end={link.path === '/'}
        className={({ isActive }) =>
          `flex flex-col items-center justify-center gap-0.5 transition-all duration-300 min-w-[48px] py-1 ${
            isActive
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-400 dark:text-gray-500'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'}`} />
            <span className="text-[9px] font-bold">{link.name}</span>
          </>
        )}
      </NavLink>
    );
  };

  return (
    <nav className="w-full h-[70px] flex items-center justify-evenly px-2">
      {leftLinks.map(renderLink)}
      {/* Empty space for FAB */}
      <div className="w-[56px] h-full pointer-events-none shrink-0" />
      {rightLinks.map(renderLink)}
    </nav>
  );
}

/* ─── Desktop Sidebar ────────────────────────────────── */
function DesktopNav({ logout }: { logout: () => void }) {
  return (
    <div className="flex flex-col h-full p-5">
      {/* Brand */}
      <div className="flex items-center gap-3 px-3 py-4 mb-8">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
          <PieChart className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-extrabold text-slate-800 dark:text-white leading-none">ExpenseTrack</h1>
          <p className="text-[10px] text-slate-400 dark:text-gray-500 font-semibold mt-0.5">Smart Finance</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex flex-col gap-1 flex-1">
        <p className="text-[10px] font-bold text-slate-400 dark:text-gray-600 uppercase tracking-widest px-3 mb-2">Menu</p>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 group ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-500 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800 hover:text-slate-800 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-transparent group-hover:bg-slate-100 dark:group-hover:bg-gray-700'}`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-gray-400'}`} />
                  </div>
                  {link.name}
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom: Account / Settings */}
      <div className="border-t border-slate-100 dark:border-gray-800 pt-4 mt-4">
        <NavLink
          to="/account"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-sm font-semibold transition-all ${
              isActive
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400'
                : 'text-slate-500 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800 hover:text-slate-800 dark:hover:text-white'
            }`
          }
        >
          <div className="p-2 rounded-xl bg-slate-100 dark:bg-gray-800">
            <User className="w-4 h-4" />
          </div>
          Account Details
        </NavLink>
      </div>
    </div>
  );
}

/* ─── Export ─────────────────────────────────────────── */
export default function Navigation({ desktop = false }) {
  const logout = useAppStore((state) => state.logout);
  return desktop ? <DesktopNav logout={logout} /> : <MobileNav />;
}
