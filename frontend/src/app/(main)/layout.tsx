'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HOME_BG } from '../../lib/look';
import { useAppStore } from '../../store/useAppStore';
import { AppHeader } from '../../ui/AppHeader';
import { useDesktop } from '../../lib/useDesktop';
import { PhoneFrame } from '../../ui/PhoneFrame';
import { TabBar } from '../../ui/TabBar';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const token = useAppStore((s) => s.token);
  const router = useRouter();
  const desktop = useDesktop();

  useEffect(() => {
    if (!token) router.replace('/login');
  }, [token, router]);

  if (!token) return null;
  return (
    <PhoneFrame background={HOME_BG} nav>
      {children}
      {!desktop && <AppHeader />}
      {!desktop && <TabBar />}
    </PhoneFrame>
  );
}
