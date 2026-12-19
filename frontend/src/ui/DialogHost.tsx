'use client';

import { useDialogStore } from '../store/useDialogStore';

/** Alert box that replaces the phone's native alerts. */
export function DialogHost() {
  const dialog = useDialogStore((s) => s.dialog);
  const close = useDialogStore((s) => s.close);
  if (!dialog) return null;
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 80,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: 'rgba(0,0,0,0.55)',
      }}
      onClick={close}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 320,
          borderRadius: 24,
          backgroundColor: '#18204a',
          border: '1px solid rgba(255,255,255,0.14)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: 20, gap: 6, alignItems: 'center' }}>
          <div style={{ color: '#fff', fontSize: 17, fontWeight: 800, textAlign: 'center' }}>{dialog.title}</div>
          {dialog.message && (
            <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, textAlign: 'center', lineHeight: '19px' }}>
              {dialog.message}
            </div>
          )}
        </div>
        {dialog.buttons.map((b, i) => (
          <button
            key={i}
            onClick={() => {
              close();
              void b.onPress?.();
            }}
            style={{
              padding: '14px 0',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              alignItems: 'center',
              display: 'flex',
              justifyContent: 'center',
              color: b.style === 'destructive' ? '#fb7185' : b.style === 'cancel' ? 'rgba(255,255,255,0.65)' : '#a5b4fc',
              fontSize: 16,
              fontWeight: b.style === 'cancel' ? 600 : 800,
            }}
          >
            {b.text}
          </button>
        ))}
      </div>
    </div>
  );
}
