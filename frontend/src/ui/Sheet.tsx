'use client';

import { useEffect, type ReactNode } from 'react';
import { look } from '../lib/look';
import { MAX_W } from '../lib/layout';
import { useDesktop } from '../lib/useDesktop';

/** Bottom sheet over a dimmed backdrop (like the phone's slide-up Modal). */
export function Sheet({ children, onClose, maxHeight = '88%' }: { children: ReactNode; onClose: () => void; maxHeight?: string }) {
  const desktop = useDesktop();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 60,
        alignItems: 'center',
        justifyContent: desktop ? 'center' : 'flex-end',
      }}
    >
      <style>{`@keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}} @keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes popIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}`}</style>
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.55)',
          animation: 'fadeIn 200ms linear',
        }}
      />
      <div
        style={{
          width: '100%',
          maxWidth: desktop ? 520 : MAX_W,
          maxHeight,
          backgroundColor: '#18204a',
          borderRadius: desktop ? 28 : undefined,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          border: `1px solid ${look.cardBorder}`,
          boxShadow: desktop ? '0 30px 90px rgba(0,0,0,0.5)' : undefined,
          animation: desktop ? 'popIn 220ms cubic-bezier(0.22,1,0.36,1)' : 'sheetUp 300ms cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        {children}
      </div>
    </div>
  );
}
