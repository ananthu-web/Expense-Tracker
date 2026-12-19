'use client';

import { useRef } from 'react';
import { categoryLook } from '../lib/categoryIcon';
import { rupees } from '../lib/format';
import { look } from '../lib/look';
import type { Txn } from '../lib/types';

/** One transaction row: plain list, thin line between rows. Tap = edit, long press / right click = delete. */
export default function TransactionRow({
  t,
  onPress,
  onLongPress,
}: {
  t: Txn;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const inc = t.type === 'Income';
  const { Icon, color } = categoryLook(t.category);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fired = useRef(false);
  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  return (
    <button
      onClick={() => {
        if (fired.current) fired.current = false;
        else onPress();
      }}
      onPointerDown={() => {
        fired.current = false;
        clear();
        timer.current = setTimeout(() => {
          fired.current = true;
          onLongPress();
        }, 500);
      }}
      onPointerUp={clear}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onContextMenu={(e) => {
        e.preventDefault();
        clear();
        onLongPress();
      }}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: '12px 4px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        width: '100%',
        userSelect: 'none',
        WebkitTouchCallout: 'none',
      }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: 23,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: color + '26',
        }}
      >
        <Icon size={22} color={color} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
          {t.category}
        </div>
        <div
          style={{ color: look.muted, fontSize: 12, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}
        >
          {t.notes || t.type}
        </div>
      </div>
      <div style={{ color: inc ? '#34d399' : '#fb7185', fontWeight: 800, fontSize: 17 }}>
        {inc ? '+' : '-'}
        {rupees(t.amount, 0)}
      </div>
    </button>
  );
}
