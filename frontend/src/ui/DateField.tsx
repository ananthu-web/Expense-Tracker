'use client';

import { useRef } from 'react';
import { fromYmd, ymd } from '../lib/format';

/** Shows the date as text; tapping it opens the browser's date picker. */
export function DateField({ value, onChange, max }: { value: Date; onChange: (d: Date) => void; max?: Date }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div style={{ flex: 1, padding: '8px 0' }}>
      <div style={{ color: '#fff', fontWeight: 700 }}>{ymd(value)}</div>
      <input
        ref={input}
        type="date"
        value={ymd(value)}
        max={max ? ymd(max) : undefined}
        onChange={(e) => e.target.value && onChange(fromYmd(e.target.value))}
        onClick={() => input.current?.showPicker?.()}
        aria-label="Date"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
      />
    </div>
  );
}
