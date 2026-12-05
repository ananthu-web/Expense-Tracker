'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../store/useAppStore';
import Layout from '../../components/Layout';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const token = useAppStore((state) => state.token);
  const router = useRouter();

  useEffect(() => {
    if (!token) router.replace('/login');
  }, [token, router]);

  if (!token) return null;
  return <Layout>{children}</Layout>;
}
