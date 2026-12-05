'use client';

import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { useAppStore } from '../store/useAppStore';
import { useThemeStore } from '../store/useThemeStore';
import WakeUpScreen from '../components/WakeUpScreen';

// Base URL for API requests (needed in production, where the API is a separate host)
axios.defaults.baseURL = process.env.NEXT_PUBLIC_API_URL || '';

// Global Axios interceptor: 401 -> logout, network error -> server asleep
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      useAppStore.getState().logout();
    }
    if (!error.response && error.message === 'Network Error') {
      useAppStore.getState().setServerAwake(false);
    }
    return Promise.reject(error);
  }
);

export default function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const isDark = useThemeStore((s) => s.isDark);
  const setServerAwake = useAppStore((s) => s.setServerAwake);

  useEffect(() => {
    // Read persisted auth/theme from localStorage only on the client
    useAppStore.getState().hydrate();
    useThemeStore.getState().hydrate();
    setMounted(true);
  }, []);

  // Proactive check: is the server (Render) asleep?
  useEffect(() => {
    const checkServer = async () => {
      try {
        await axios.get('/ping', { timeout: 2000 });
        setServerAwake(true);
      } catch (err) {
        if (axios.isAxiosError(err) && (err.code === 'ECONNABORTED' || !err.response)) setServerAwake(false);
      }
    };
    checkServer();
  }, [setServerAwake]);

  return (
    <>
      <Toaster
        position="top-center"
        reverseOrder={false}
        containerStyle={{ top: 'max(env(safe-area-inset-top), 16px)' }}
        toastOptions={{
          style: {
            background: isDark ? '#1f2937' : '#fff',
            color: isDark ? '#f1f5f9' : '#0f172a',
            borderRadius: '16px',
            boxShadow: isDark ? '0 8px 30px rgba(0,0,0,0.3)' : '0 8px 30px rgba(0,0,0,0.08)',
            fontWeight: '600',
            fontSize: '14px',
            padding: '12px 16px',
            border: isDark ? '1px solid #374151' : '1px solid #f1f5f9',
          },
          success: { iconTheme: { primary: '#10b981', secondary: isDark ? '#1f2937' : '#fff' } },
          error: { iconTheme: { primary: '#f43f5e', secondary: isDark ? '#1f2937' : '#fff' } },
        }}
      />
      <WakeUpScreen />
      {mounted ? children : null}
    </>
  );
}
