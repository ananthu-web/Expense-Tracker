'use client';

import { CalendarDays } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { HEADER_H } from '../lib/layout';
import { BAR_BG } from '../lib/look';
import { useHeaderStore } from '../store/useHeaderStore';
import { Logo } from './Logo';

/**
 * Fixed top bar with curved bottom corners: logo and app name on the left,
 * calendar button on the right. Content scrolls underneath it.
 */
export function AppHeader() {
  const router = useRouter();
  const scrolled = useHeaderStore((s) => s.scrolled);
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        paddingTop: 'env(safe-area-inset-top, 0px)',
        height: HEADER_H,
        paddingLeft: 20,
        paddingRight: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        pointerEvents: 'none',
      }}
    >
      {/* Curved bar: invisible at the top, fades in once content scrolls. */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: scrolled ? 1 : 0,
          transition: 'opacity 180ms linear',
          backgroundColor: BAR_BG,
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
          border: '1px solid rgba(255,255,255,0.1)',
          borderTopWidth: 0,
          boxShadow: '0 4px 12px rgba(143,92,247,0.3)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Logo size={30} />
        <div style={{ color: '#fff', fontSize: 16, fontWeight: 800 }}>ExpenseTrack</div>
      </div>
      <button
        onClick={() => router.push('/calendar')}
        aria-label="Calendar"
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(255,255,255,0.1)',
          display: 'flex',
          pointerEvents: 'auto',
        }}
      >
        <CalendarDays size={20} color="#fff" />
      </button>
    </div>
  );
}
