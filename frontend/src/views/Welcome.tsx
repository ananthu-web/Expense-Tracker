'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Welcome is now the first onboarding slide; old links land there. */
export default function Welcome() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/onboarding');
  }, [router]);
  return null;
}
