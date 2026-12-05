'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../store/useAppStore';
import toast from 'react-hot-toast';
import axios from 'axios';
import { Wallet, ArrowRight, Mail, Lock, TrendingUp, Shield, Zap } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { getErrorMessage } from '../../types';

const features = [
  { icon: TrendingUp, text: 'Smart spending insights' },
  { icon: Shield, text: 'Secure & private' },
  { icon: Zap, text: 'Instant expense tracking' },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const setAuth = useAppStore(state => state.setAuth);
  const router = useRouter();

  // First-time visitors go through onboarding first
  useEffect(() => {
    if (!localStorage.getItem('hasSeenOnboarding')) router.replace('/welcome');
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please enter email and password');
    setIsLoading(true);
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      setAuth({ name: data.name, email: data.email }, data.token);
      toast.success(`Welcome back, ${data.name}! 👋`);
      router.push('/');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex items-center justify-center p-4 transition-colors duration-300">
      {/* Theme toggle in corner */}
      <div
        className="fixed right-4 z-50"
        style={{ top: 'calc(env(safe-area-inset-top) + 16px)' }}
      >
        <ThemeToggle />
      </div>

      <div className="w-full max-w-5xl flex rounded-[32px] overflow-hidden shadow-2xl shadow-slate-200 dark:shadow-black/40 bg-white dark:bg-gray-900 min-h-[600px]">

        {/* ── Left Branding Panel (desktop only) ── */}
        <div className="hidden md:flex md:w-[45%] bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 flex-col justify-between p-10 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-10 w-48 h-48 bg-indigo-400/20 rounded-full blur-2xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-extrabold text-lg">ExpenseTrack</span>
          </div>

          <div className="relative z-10">
            <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
              Smarter tracking.<br />
              <span className="text-indigo-200">Better finances.</span>
            </h1>
            <p className="text-indigo-200 font-medium text-base leading-relaxed mb-8">
              Join thousands managing their money with real-time insights and beautiful visualizations.
            </p>
            <div className="space-y-3">
              {features.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/15 rounded-xl flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-indigo-100 text-sm font-semibold">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-indigo-300 text-xs font-medium">© 2025 ExpenseTrack. All rights reserved.</p>
        </div>

        {/* ── Right Form Panel ── */}
        <div className="flex-1 flex flex-col">
          {/* Mobile top banner */}
          <div className="md:hidden bg-gradient-to-br from-indigo-600 to-indigo-800 px-8 pt-14 pb-16 relative overflow-hidden shrink-0">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/20 rounded-3xl flex items-center justify-center mb-4">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-extrabold text-white mb-1">Welcome Back</h1>
              <p className="text-indigo-200 text-sm font-medium">Sign in to your account</p>
            </div>
          </div>

          {/* Form area */}
          <div className="flex-1 flex flex-col justify-center px-8 md:px-12 py-10 -mt-5 md:mt-0 bg-white dark:bg-gray-900 rounded-t-[28px] md:rounded-none">
            <div className="hidden md:block mb-8">
              <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Welcome Back</h2>
              <p className="text-slate-400 dark:text-gray-500 font-medium mt-1">Sign in to continue to your dashboard.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 max-w-sm w-full mx-auto md:mx-0">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 dark:text-gray-500" />
                  <input
                    type="email"
                    className="w-full bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-[18px] py-4 pl-12 pr-4 text-slate-800 dark:text-white font-medium placeholder:text-slate-300 dark:placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                    placeholder="name@example.com"
                    value={email} onChange={e => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 dark:text-gray-500" />
                  <input
                    type="password"
                    className="w-full bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-[18px] py-4 pl-12 pr-4 text-slate-800 dark:text-white font-medium placeholder:text-slate-300 dark:placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                    placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button
                disabled={isLoading}
                type="submit"
                className="w-full mt-2 bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-[20px] transition-all active:scale-[0.98] shadow-[0_4px_15px_rgba(15,23,42,0.15)] dark:shadow-indigo-900/30 flex justify-center items-center gap-2 group disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Sign In <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                )}
              </button>
            </form>

            <div className="flex items-center gap-4 my-5 max-w-sm w-full mx-auto md:mx-0">
              <div className="flex-1 h-px bg-slate-200 dark:bg-gray-700" />
              <span className="text-xs text-slate-400 dark:text-gray-500 font-semibold">OR</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-gray-700" />
            </div>

            <p className="text-center md:text-left text-slate-600 dark:text-gray-400 font-medium text-sm max-w-sm mx-auto md:mx-0">
              Don't have an account?{' '}
              <Link href="/register" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold ml-1">Create one free</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
