'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HOME_BG } from '../../lib/look';
import { useAppStore } from '../../store/useAppStore';
import { PhoneFrame } from '../../ui/PhoneFrame';

/** Pages without the header and tab bar (like the phone's Calendar screen). */
export default function PlainLayout({ children }: { children: React.ReactNode }) {
  const token = useAppStore((s) => s.token);
  const router = useRouter();

  useEffect(() => {
    if (!token) router.replace('/login');
  }, [token, router]);

  if (!token) return null;
  return <PhoneFrame background={HOME_BG} nav>{children}</PhoneFrame>;
}
