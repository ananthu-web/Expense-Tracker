'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AUTH_BG } from '../../lib/look';
import { useAppStore } from '../../store/useAppStore';
import { PhoneFrame } from '../../ui/PhoneFrame';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const token = useAppStore((s) => s.token);
  const router = useRouter();

  // Already signed in -> straight to Home
  useEffect(() => {
    if (token) router.replace('/');
  }, [token, router]);

  if (token) return null;
  return <PhoneFrame background={AUTH_BG}>{children}</PhoneFrame>;
}
