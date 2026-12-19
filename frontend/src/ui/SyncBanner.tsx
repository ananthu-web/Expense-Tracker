'use client';

import { CloudCheck } from 'lucide-react';
import { useEffect } from 'react';
import { useOfflineStore } from '../store/useOfflineStore';

/** Small message at the top: shown after offline transactions are synced. */
export function SyncBanner() {
  const message = useOfflineStore((s) => s.message);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => useOfflineStore.getState().clearMessage(), 3500);
    return () => clearTimeout(t);
  }, [message]);
  if (!message) return null;
  return (
    <div
      style={{
        position: 'fixed',
        top: 'calc(env(safe-area-inset-top, 0px) + 8px)',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(390px, calc(100vw - 40px))',
        zIndex: 70,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 14,
        borderRadius: 18,
        backgroundColor: '#059669',
        pointerEvents: 'none',
      }}
    >
      <CloudCheck color="#fff" size={20} />
      <div style={{ color: '#fff', fontWeight: 700, flex: 1 }}>{message}</div>
    </div>
  );
}
