'use client';

import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { useAppReady } from '../store/useAppReadyStore';
import { useAppStore } from '../store/useAppStore';
import { useOfflineStore } from '../store/useOfflineStore';
import { AnimatedSplash } from '../ui/AnimatedSplash';
import { DialogHost } from '../ui/DialogHost';
import { SyncBanner } from '../ui/SyncBanner';
import { WakeUpScreen } from '../ui/WakeUpScreen';

// Base URL for API requests (needed in production, where the API is a separate host)
axios.defaults.baseURL = process.env.NEXT_PUBLIC_API_URL || '';

// Every request carries the saved login
axios.interceptors.request.use((config) => {
  const token = useAppStore.getState().token;
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global Axios interceptor: 401 -> logout, network error -> server asleep
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401 && useAppStore.getState().token) {
      useAppStore.getState().logout();
    }
    if (!error.response && error.message === 'Network Error' && navigator.onLine) {
      useAppStore.getState().setServerAwake(false);
    }
    return Promise.reject(error);
  },
);

export default function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const token = useAppStore((s) => s.token);
  const setServerAwake = useAppStore((s) => s.setServerAwake);

  useEffect(() => {
    // Read the saved login from localStorage only on the client
    useAppStore.getState().hydrate();
    useOfflineStore.getState().hydrate();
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
    void checkServer();
  }, [setServerAwake]);

  // Send transactions saved offline: when logged in, when the page comes back, when the network returns
  useEffect(() => {
    if (!token) return;
    const run = () => void useOfflineStore.getState().sync();
    run();
    window.addEventListener('online', run);
    const onVisible = () => document.visibilityState === 'visible' && run();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', run);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [token]);

  const endSplash = useCallback(() => {
    setShowSplash(false);
    useAppReady.getState().finish();
  }, []);

  return (
    <>
      {mounted ? children : null}
      <SyncBanner />
      <DialogHost />
      <WakeUpScreen />
      {showSplash && <AnimatedSplash onDone={endSplash} />}
    </>
  );
}
