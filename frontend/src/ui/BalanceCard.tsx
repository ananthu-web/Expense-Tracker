'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { rupees } from '../lib/format';
import { diag } from '../lib/look';
import { useTween } from '../lib/useTween';
import { Wallet3D } from './Wallet3D';

export function BalanceCard({ balance, income, expense }: { balance: number; income: number; expense: number }) {
  // Like bank apps: amounts stay hidden until you tap the wallet, which opens.
  const [shown, setShown] = useState(false);
  // Amounts count up from 0 each time they are revealed.
  const t = useTween(shown, shown ? 1 : 0, 220);
  const show = (n: number) => (shown ? rupees(n * t) : '₹ ••••••');
  const text = show(balance);
  const fontSize = Math.max(18, Math.min(36, Math.floor(320 / (text.length * 0.6))));
  return (
    <div
      style={{
        borderRadius: 32,
        padding: '16px 24px',
        background: diag(['#c15bff', '#8f5cf7', '#4f7df0', '#1ea5e8', '#0b86cf'], [0, 0.3, 0.55, 0.8, 1]),
        boxShadow: '0 8px 18px rgba(143,92,247,0.55)',
      }}
    >
      <div style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>Total Balance</div>
        {/* The wallet is the show/hide button */}
        <button
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? 'Hide balance' : 'Show balance'}
          style={{ display: 'flex', padding: 0 }}
        >
          <Wallet3D open={shown} />
        </button>
      </div>
      <div
        style={{
          color: '#fff',
          fontSize,
          fontWeight: 800,
          marginTop: 0,
          marginBottom: 12,
          whiteSpace: 'nowrap',
          lineHeight: 1.2,
        }}
      >
        {text}
      </div>
      <div style={{ flexDirection: 'row', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: 10 }}>
        <Stat label="Income" value={show(income)} icon={<ArrowDownRight size={13} color="#d1fae5" />} />
        <Stat label="Expenses" value={show(expense)} icon={<ArrowUpRight size={13} color="#ffe4e6" />} />
      </div>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {icon}
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 600 }}>{label}</div>
      </div>
      <div
        style={{
          color: '#fff',
          fontSize: 17,
          fontWeight: 700,
          marginTop: 2,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis', display: 'block',
        }}
      >
        {value}
      </div>
    </div>
  );
}
