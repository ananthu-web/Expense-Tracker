import type { CSSProperties, ReactNode } from 'react';
import { look } from '../lib/look';

/** Rounded surface used by every Dashboard section. */
export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        backgroundColor: look.solid,
        border: `1px solid ${look.cardBorder}`,
        borderRadius: 28,
        padding: 20,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Small label above form fields. */
export function Label({ text }: { text: string }) {
  return (
    <div style={{ color: look.muted, fontSize: 11, fontWeight: 800, letterSpacing: 1.2 }}>{text}</div>
  );
}
