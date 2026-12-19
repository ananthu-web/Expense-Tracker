'use client';

import { ArrowLeftRight, CalendarDays, ChartColumn, House, Plus, User, type LucideIcon } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { BRAND_D } from '../lib/look';
import { useAppStore } from '../store/useAppStore';
import { Logo } from './Logo';

const ITEMS: { href: string; Icon: LucideIcon; label: string }[] = [
  { href: '/', Icon: House, label: 'Home' },
  { href: '/transactions', Icon: ArrowLeftRight, label: 'Transactions' },
  { href: '/add', Icon: Plus, label: 'Add' },
  { href: '/analytics', Icon: ChartColumn, label: 'Analytics' },
  { href: '/calendar', Icon: CalendarDays, label: 'Calendar' },
  { href: '/account', Icon: User, label: 'Account' },
];

/** Desktop left navigation, same dark bar colour and brand gradient as the phone tab bar. */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  return (
    <div
      style={{
        width: 248,
        height: '100dvh',
        backgroundColor: '#0e1433',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '4px 0 24px rgba(143,92,247,0.18)',
        padding: '28px 16px 20px',
        gap: 6,
        zIndex: 5,
      }}
    >
      <div style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: '0 10px 24px' }}>
        <Logo size={36} />
        <div style={{ color: '#fff', fontSize: 18, fontWeight: 800 }}>ExpenseTrack</div>
      </div>
      {ITEMS.map(({ href, Icon, label }) => {
        const on = pathname === href;
        return (
          <button
            key={href}
            onClick={() => router.push(href)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              borderRadius: 16,
              display: 'flex',
              textAlign: 'left',
              background: on ? BRAND_D : 'transparent',
              boxShadow: on ? '0 6px 16px rgba(143,92,247,0.35)' : 'none',
              color: on ? '#fff' : 'rgba(255,255,255,0.6)',
              fontWeight: 700,
              fontSize: 15,
              cursor: 'pointer',
            }}
          >
            <Icon size={20} color={on ? '#fff' : 'rgba(255,255,255,0.6)'} />
            {label}
          </button>
        );
      })}
      <div style={{ flex: 1 }} />
      {user && (
        <div style={{ padding: '12px 14px', borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', gap: 2 }}>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, display: 'block' }}>{user.name}</div>
          <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user.email}
          </div>
        </div>
      )}
    </div>
  );
}
