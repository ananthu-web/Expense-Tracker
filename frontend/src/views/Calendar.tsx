'use client';

import axios from 'axios';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { categoryLook } from '../lib/categoryIcon';
import { rupees } from '../lib/format';
import { look } from '../lib/look';
import type { Txn } from '../lib/types';
import { useDataStore } from '../store/useDataStore';
import { Spinner } from '../ui/Spinner';
import { Total } from '../ui/Total';

type Day = { income: number; expense: number; count: number; transactions: Txn[] };

const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function iso(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const dot = (c: string) => ({ width: 5, height: 5, borderRadius: 3, backgroundColor: c }) as const;

export default function Calendar() {
  const router = useRouter();
  const version = useDataStore((s) => s.version);
  const [now] = useState(() => new Date());
  const [cur, setCur] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [map, setMap] = useState<Record<string, Day> | null>(null);
  const [error, setError] = useState('');
  const [sel, setSel] = useState<string | null>(null);

  const y = cur.getFullYear();
  const m = cur.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const lead = new Date(y, m, 1).getDay();
  const key = `${y}-${String(m + 1).padStart(2, '0')}`;
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());

  useEffect(() => {
    let live = true;
    axios
      .get<Record<string, Day>>(`/api/analytics/calendar?month=${key}`)
      .then((r) => {
        if (!live) return;
        setMap(r.data);
        setError('');
      })
      .catch((e: unknown) => {
        if (live) setError(getErrorMessage(e, 'Couldn’t load calendar'));
      });
    return () => {
      live = false;
    };
  }, [key, version]);

  const go = (delta: number) => {
    setMap(null);
    setSel(null);
    setCur(new Date(y, m + delta, 1));
  };

  const all = Object.values(map ?? {});
  const income = all.reduce((s, d) => s + d.income, 0);
  const expense = all.reduce((s, d) => s + d.expense, 0);
  const day = sel && map ? map[sel] : null;

  const cells: (number | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];

  const card = {
    backgroundColor: look.solid,
    border: `1px solid ${look.cardBorder}`,
    borderRadius: 28,
  } as const;

  return (
    <div
      className="no-scrollbar"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 40px)',
        paddingLeft: 'max(20px, calc((100% - 760px) / 2))',
        paddingRight: 'max(20px, calc((100% - 760px) / 2))',
        gap: 16,
      }}
    >
      {/* Header */}
      <div style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <button
          onClick={() => router.back()}
          aria-label="Back"
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255,255,255,0.1)',
          }}
        >
          <ChevronLeft size={22} color="#fff" />
        </button>
        <div style={{ color: look.title, fontSize: 22, fontWeight: 800 }}>Calendar</div>
      </div>

      {/* Month card */}
      <div style={{ ...card, padding: 18 }}>
        <div style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <button onClick={() => go(-1)} aria-label="Previous month" style={{ display: 'flex' }}>
            <ChevronLeft size={24} color={look.muted} />
          </button>
          <div style={{ color: '#fff', fontSize: 18, fontWeight: 800 }}>
            {cur.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </div>
          <button onClick={() => go(1)} aria-label="Next month" style={{ display: 'flex' }}>
            <ChevronRight size={24} color={look.muted} />
          </button>
        </div>

        <div style={{ flexDirection: 'row', marginBottom: 6 }}>
          {WEEK.map((w, i) => (
            <div
              key={i}
              style={{ width: `${100 / 7}%`, textAlign: 'center', color: look.muted, fontSize: 12, fontWeight: 700 }}
            >
              {w}
            </div>
          ))}
        </div>

        <div style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {cells.map((d, i) => {
            if (d === null) return <div key={`b${i}`} style={{ width: `${100 / 7}%`, height: 52 }} />;
            const k = iso(y, m, d);
            const info = map?.[k];
            const on = sel === k;
            const isToday = k === today;
            return (
              <button
                key={k}
                onClick={() => setSel(on ? null : k)}
                style={{
                  width: `${100 / 7}%`,
                  height: 52,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 44,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    backgroundColor: on ? '#6366f1' : 'transparent',
                    border: isToday && !on ? '1.5px solid #a5b4fc' : '1.5px solid transparent',
                  }}
                >
                  <div style={{ color: '#fff', fontWeight: on || isToday ? 800 : 600, fontSize: 15 }}>{d}</div>
                  <div style={{ flexDirection: 'row', gap: 3, height: 5 }}>
                    {!!info?.income && <div style={dot('#34d399')} />}
                    {!!info?.expense && <div style={dot('#fb7185')} />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Month totals */}
      {map && (
        <div style={{ flexDirection: 'row', gap: 10 }}>
          <Total label="Income" value={income} income />
          <Total label="Expenses" value={expense} income={false} />
        </div>
      )}

      {!map && !error && (
        <div style={{ alignItems: 'center' }}>
          <Spinner />
        </div>
      )}
      {!!error && <div style={{ color: '#fb7185', textAlign: 'center' }}>{error}</div>}

      {/* Selected day */}
      {sel && map && (
        <div style={{ ...card, padding: 18, gap: 4 }}>
          <div style={{ color: '#fff', fontSize: 16, fontWeight: 800 }}>
            {new Date(`${sel}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          {!day ? (
            <div style={{ color: look.muted, marginTop: 6 }}>No transactions on this day</div>
          ) : (
            <>
              <div style={{ color: look.muted, marginBottom: 6 }}>
                {day.count} transaction{day.count > 1 ? 's' : ''}
              </div>
              {day.transactions.map((t) => {
                const inc = t.type === 'Income';
                const { Icon, color } = categoryLook(t.category);
                return (
                  <div
                    key={t._id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      padding: '10px 0',
                      borderTop: '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: color + '26',
                      }}
                    >
                      <Icon size={19} color={color} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: '#fff', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                        {t.category}
                      </div>
                      <div
                        style={{ color: look.muted, fontSize: 12, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}
                      >
                        {t.notes || t.type}
                      </div>
                    </div>
                    <div style={{ color: inc ? '#34d399' : '#fb7185', fontWeight: 800 }}>
                      {inc ? '+' : '-'}
                      {rupees(t.amount, 0)}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
