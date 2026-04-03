import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, PieChart, LogOut, Calendar as CalendarIcon } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function Navigation() {
  const logout = useAppStore((state) => state.logout);

  const links = [
    { name: 'Overview', path: '/', icon: LayoutDashboard },
    { name: 'Records', path: '/transactions', icon: Receipt },
    { name: 'Analytics', path: '/analytics', icon: PieChart },
    { name: 'Calendar', path: '/calendar', icon: CalendarIcon },
  ];

  return (
    <nav className="w-full h-20 md:h-screen flex flex-col justify-center md:items-start p-0 md:p-6 overflow-hidden">
      
      {/* Brand Logo for desktop */}
      <div className="hidden md:flex flex-col w-full items-center mb-10">
        <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-primary/30 to-purple-600/30 flex items-center justify-center mb-4 shadow-[0_4px_20px_rgba(59,130,246,0.3)] border border-white/5">
          <Receipt className="text-white w-8 h-8 drop-shadow-lg" />
        </div>
        <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-300 to-purple-300 tracking-wider">EXPENSE<span className="text-white">TRACK</span></h1>
      </div>

      {/* Navigation Links Group */}
      <div className="flex flex-row justify-around items-center md:flex-col md:justify-start w-full h-full md:h-auto gap-0 md:gap-3 px-2 md:px-0">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-4 p-2 md:px-5 md:py-4 w-[76px] md:w-full rounded-[18px] transition-all duration-300 group ${
                  isActive ? 'bg-primary/20 text-white shadow-[0_0_20px_rgba(59,130,246,0.15)] md:border border-primary/20' : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`
              }
            >
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-center md:items-center gap-1.5 md:gap-4">
                <Icon className="w-6 h-6 md:w-6 md:h-6 transition-transform group-hover:scale-110" />
                <span className="text-[11px] md:text-[15px] font-semibold tracking-wide whitespace-nowrap">{link.name}</span>
              </div>
            </NavLink>
          );
        })}

        {/* Mobile Logout Button (Visible only on smartphone screens) */}
        <button
          onClick={logout}
          className="flex md:hidden flex-col items-center justify-center gap-1.5 p-2 w-[76px] rounded-[18px] text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all duration-300"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-[11px] font-semibold tracking-wide">Logout</span>
        </button>
      </div>

      {/* Desktop Logout Button */}
      <div className="hidden md:flex flex-col w-full gap-2 mt-auto">
        <div className="w-full h-px bg-slate-700/50 my-4"></div>
        <button
          onClick={logout}
          className="flex flex-row items-center gap-4 px-5 py-4 w-full rounded-[18px] text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-300 group"
        >
          <LogOut className="w-6 h-6 transition-transform group-hover:-translate-x-1" />
          <span className="text-[15px] font-semibold tracking-wide">Secure Logout</span>
        </button>
      </div>
      
    </nav>
  );
}
