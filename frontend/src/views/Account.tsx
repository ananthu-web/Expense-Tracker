'use client';

import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { User, Mail, Lock, ArrowLeft, Save, LogOut } from 'lucide-react';
import { getErrorMessage } from '../types';

export default function Account() {
  const { user, token, setAuth, logout } = useAppStore();
  const router = useRouter();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      return toast.error('Name and Email are required');
    }

    setIsLoading(true);
    try {
      const payload: { name: string; email: string; password?: string } = { name, email };
      if (password) payload.password = password;

      const { data } = await axios.put('/api/auth/profile', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update global auth store with new user data and token
      setAuth({ name: data.name, email: data.email }, data.token);
      toast.success('Successfully updated profile! ✨');
      setPassword(''); // Clear password field after updating
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update profile'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    router.push('/');
    logout();
  };

  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-[calc(env(safe-area-inset-bottom)+20px)] relative px-5 pt-6 md:px-0 md:pt-0">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.back()}
            className="w-10 h-10 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-gray-800 text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">Your Account</h1>
        </div>
        {!isEditing && (
          <button
            onClick={() => {
              setName(user?.name || '');
              setEmail(user?.email || '');
              setIsEditing(true);
            }}
            className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors bg-indigo-50 dark:bg-indigo-500/10 px-4 py-2 rounded-xl"
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[28px] p-6 shadow-sm border border-slate-100 dark:border-gray-800 mb-6">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-3xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center border-4 border-white dark:border-gray-900 shadow-xl shadow-indigo-100/50 dark:shadow-none shrink-0 text-indigo-600 dark:text-indigo-400">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white leading-tight">{user?.name}</h2>
            <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">Manage your personal information</p>
          </div>
        </div>

        {!isEditing ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest mb-1">Display Name</label>
              <p className="text-base font-semibold text-slate-800 dark:text-white">{user?.name}</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest mb-1">Email Address</label>
              <p className="text-base font-semibold text-slate-800 dark:text-white">{user?.email}</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest mb-1">Password</label>
              <p className="text-base font-semibold text-slate-800 dark:text-white">••••••••••••</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2">Display Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-transparent focus:border-indigo-400 dark:focus:border-indigo-500 rounded-2xl py-3.5 pl-12 pr-4 outline-none transition-all text-slate-800 dark:text-white font-semibold"
                  placeholder="Your Name"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-transparent focus:border-indigo-400 dark:focus:border-indigo-500 rounded-2xl py-3.5 pl-12 pr-4 outline-none transition-all text-slate-800 dark:text-white font-semibold"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2">
                Update Password <span className="text-[10px] text-slate-400 dark:text-gray-500 font-semibold normal-case tracking-normal ml-1">(Optional)</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-gray-800 border-2 border-transparent focus:border-indigo-400 dark:focus:border-indigo-500 rounded-2xl py-3.5 pl-12 pr-4 outline-none transition-all text-slate-800 dark:text-white font-semibold placeholder:text-slate-400"
                  placeholder="New password (leave blank to keep current)"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setName(user?.name || '');
                  setEmail(user?.email || '');
                  setPassword('');
                }}
                className="flex-1 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 font-bold py-4 px-6 rounded-2xl transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || (!name || !email)}
                className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-indigo-600/20 dark:shadow-indigo-900/30 flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Save <Save className="w-5 h-5" /></>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      <button
        onClick={handleLogout}
        className="w-full bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 font-bold py-4 px-6 rounded-2xl transition-all active:scale-[0.98] border border-rose-100 dark:border-rose-900/30 flex justify-center items-center gap-2"
      >
        <LogOut className="w-5 h-5" /> Sign Out
      </button>
      
      <p className="text-center mt-6 text-xs font-semibold text-slate-400 dark:text-gray-600 uppercase tracking-widest">
        ExpenseTrack App
      </p>
    </div>
  );
}
