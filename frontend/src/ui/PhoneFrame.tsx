'use client';

import type { ReactNode } from 'react';
import { MAX_W } from '../lib/layout';
import { useDesktop } from '../lib/useDesktop';
import { Sidebar } from './Sidebar';

/**
 * Phones: a full-height column. Desktop: sidebar + wide content area for the app
 * (`nav`), or a centred panel on a full-screen backdrop for sign-in screens.
 */
export function PhoneFrame({
  children,
  background,
  nav = false,
}: {
  children: ReactNode;
  background: string;
  nav?: boolean;
}) {
  const desktop = useDesktop();

  if (desktop && nav) {
    return (
      <div style={{ width: '100%', height: '100dvh', flexDirection: 'row', background, overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ flex: 1, height: '100dvh', overflow: 'hidden' }}>{children}</div>
      </div>
    );
  }

  if (desktop) {
    return <div style={{ width: '100%', height: '100dvh', overflow: 'hidden', background }}>{children}</div>;
  }

  return (
    <div style={{ width: '100%', height: '100dvh', alignItems: 'center', backgroundColor: '#0b1020' }}>
      <div
        style={{
          width: '100%',
          maxWidth: MAX_W,
          height: '100dvh',
          overflow: 'hidden',
          background,
        }}
      >
        {children}
      </div>
    </div>
  );
}
