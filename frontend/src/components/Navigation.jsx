import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PieChart, Calendar as CalendarIcon, LogOut, Receipt, TrendingUp } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const links = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Transactions', path: '/transactions', icon: Receipt },
  { name: 'Analytics', path: '/analytics', icon: TrendingUp },
  { name: 'Calendar', path: '/calendar', icon: CalendarIcon },
];

/* ─── Mobile Bottom Tab Bar ─────────────────────────── */
function MobileNav({ logout }) {
  // Only show 3 main + profile (FAB sits in the middle gap)
  const mobileLinks = [links[0], links[2], links[3]];

  return (
    <nav className="w-full h-[70px] flex justify-between items-center px-6">
      {mobileLinks.map((link, index) => {
        const Icon = link.icon;
        return (
          <div key={link.name} className={`flex ${index === 1 ? 'mx-10' : ''}`}>
            <NavLink
              to={link.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 transition-all duration-300 w-12 ${
                  isActive ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-6 h-6 transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'}`} />
                  <span className={`text-[10px] font-semibold transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>{link.name}</span>
                </>
              )}
            </NavLink>
          </div>
        );
      })}

      <button
        onClick={logout}
        className="flex flex-col items-center justify-center w-12 text-slate-400 hover:text-rose-500 transition-all"
      >
        <LogOut className="w-6 h-6" />
      </button>
    </nav>
  );
}

/* ─── Desktop Sidebar ────────────────────────────────── */
function DesktopNav({ logout }) {
  return (
    <div className="flex flex-col h-full p-5">
      {/* Brand */}
      <div className="flex items-center gap-3 px-3 py-4 mb-8">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
          <PieChart className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-extrabold text-slate-800 leading-none">ExpenseTrack</h1>
          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Smart Finance</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex flex-col gap-1 flex-1">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Menu</p>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 group ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-indigo-100' : 'bg-transparent group-hover:bg-slate-100'}`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`} />
                  </div>
                  {link.name}
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom: User + Logout */}
      <div className="border-t border-slate-100 pt-4 mt-4">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-sm font-semibold text-rose-500 hover:bg-rose-50 transition-all"
        >
          <div className="p-2 rounded-xl bg-rose-50">
            <LogOut className="w-4 h-4" />
          </div>
          Sign Out
        </button>
      </div>
    </div>
  );
}

/* ─── Export ─────────────────────────────────────────── */
export default function Navigation({ desktop = false }) {
  const logout = useAppStore((state) => state.logout);
  return desktop ? <DesktopNav logout={logout} /> : <MobileNav logout={logout} />;
}
