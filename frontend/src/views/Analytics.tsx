'use client';

import axios from 'axios';
import { ChevronRight, TrendingDown, TrendingUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { monthLabel, rupees } from '../lib/format';
import { look, PIE_COLORS } from '../lib/look';
import type { Summary, Txn } from '../lib/types';
import { useDataStore } from '../store/useDataStore';
import { Card } from '../ui/Card';
import { DailyChart } from '../ui/DailyChart';
import { FlowChart } from '../ui/FlowChart';
import { Stagger } from '../ui/Reveal';
import { Screen } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { AnalyticsSkeleton, RowsSkeleton } from '../ui/Skeleton';
import { SpendingChart } from '../ui/SpendingChart';

type Data = Summary & {
  changes: { incomeChange: number; expenseChange: number; balanceChange: number };
  currentMonthLabel: string;
};
type Period = 'monthly' | 'yearly' | 'all';

const PERIODS: { id: Period; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'all', label: 'All time' },
];

export default function Analytics() {
  const version = useDataStore((s) => s.version);
  const [period, setPeriod] = useState<Period>('monthly');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const [pick, setPick] = useState<string | null>(null);
  const [daily, setDaily] = useState<Record<string, number>>({});

  const years = [...new Set((data?.availableMonths ?? []).map((m) => m.slice(0, 4)))];
  const activeMonth = month || data?.availableMonths[0] || '';
  const activeYear = year || years[0] || String(new Date().getFullYear());

  const query =
    period === 'monthly'
      ? activeMonth
        ? `?month=${activeMonth}`
        : ''
      : period === 'yearly'
        ? `?filter=yearly&year=${activeYear}`
        : '?filter=all';

  // Reload when the page opens, the filter changes, or a transaction changes
  useEffect(() => {
    let live = true;
    axios
      .get<Data>(`/api/analytics/summary${query}`)
      .then((r) => {
        if (!live) return;
        setData(r.data);
        setError('');
      })
      .catch((e: unknown) => {
        if (live) setError(getErrorMessage(e, 'Couldn’t load analytics'));
      });
    return () => {
      live = false;
    };
  }, [query, version]);

  // Daily spending line (monthly view only)
  useEffect(() => {
    if (period !== 'monthly' || !activeMonth) return;
    let live = true;
    axios
      .get<Record<string, { expense: number }>>(`/api/analytics/calendar?month=${activeMonth}`)
      .then((r) => {
        if (!live) return;
        setDaily(Object.fromEntries(Object.entries(r.data).map(([k, v]) => [k, v.expense])));
      })
      .catch(() => {
        if (live) setDaily({});
      });
    return () => {
      live = false;
    };
  }, [period, activeMonth, version]);

  const chips =
    period === 'monthly'
      ? (data?.availableMonths ?? []).map((m) => ({ id: m, label: monthLabel(m) }))
      : period === 'yearly'
        ? years.map((y) => ({ id: y, label: y }))
        : [];
  const activeChip = period === 'monthly' ? activeMonth : activeYear;
  const total = data?.pieChartData.reduce((s, d) => s + d.value, 0) ?? 0;

  return (
    <>
      <Screen gap={16} maxWidth={900}>
        <Stagger>
          <div style={{ color: look.title, fontSize: 22, fontWeight: 800 }}>Analytics</div>

          {/* Period toggle */}
          <div style={{ flexDirection: 'row', padding: 4, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.25)' }}>
            {PERIODS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderRadius: 14,
                  backgroundColor: period === p.id ? '#000' : 'transparent',
                  fontWeight: 700,
                  color: period === p.id ? '#fff' : look.muted,
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {chips.length > 0 && (
            <div className="no-scrollbar" style={{ flexDirection: 'row', gap: 8, overflowX: 'auto' }}>
              {chips.map((c) => (
                <button
                  key={c.id}
                  onClick={() => (period === 'monthly' ? setMonth(c.id) : setYear(c.id))}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 999,
                    backgroundColor: c.id === activeChip ? '#000' : 'rgba(255,255,255,0.08)',
                    color: c.id === activeChip ? '#fff' : look.muted,
                    fontWeight: 700,
                    fontSize: 13,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {!data ? (
            error ? (
              <div style={{ color: '#fb7185', textAlign: 'center', marginTop: 30 }}>{error}</div>
            ) : (
              <AnalyticsSkeleton />
            )
          ) : (
            <div style={{ gap: 16 }}>
              {/* Totals with change vs the previous period */}
              <div style={{ gap: 10 }}>
                <Stat
                  label="Income"
                  value={data.summary.income}
                  change={data.changes.incomeChange}
                  goodWhenUp
                  tone="income"
                  show={period !== 'all'}
                />
                <Stat
                  label="Expenses"
                  value={data.summary.expense}
                  change={data.changes.expenseChange}
                  goodWhenUp={false}
                  tone="expense"
                  show={period !== 'all'}
                />
                <Stat
                  label="Net Balance"
                  value={data.summary.balance}
                  change={data.changes.balanceChange}
                  goodWhenUp
                  tone="balance"
                  show={period !== 'all'}
                />
              </div>

              {data.pieChartData.length > 0 ? (
                <>
                  <SpendingChart data={data.pieChartData} onSelect={setPick} />

                  {/* Every category, biggest first. Tap for its transactions */}
                  <Card>
                    <div style={{ color: look.title, fontWeight: 700, marginBottom: 14 }}>Where it went</div>
                    <div style={{ color: look.muted, fontSize: 12, marginTop: -8, marginBottom: 14 }}>
                      Tap a row to see its transactions
                    </div>
                    <div style={{ gap: 16 }}>
                      {data.pieChartData.map((d, i) => {
                        const pct = total ? (d.value / total) * 100 : 0;
                        const col = PIE_COLORS[i % PIE_COLORS.length];
                        return (
                          <button
                            key={d.name}
                            onClick={() => setPick(d.name)}
                            style={{
                              display: 'flex',
                              width: '100%',
                              backgroundColor: 'rgba(255,255,255,0.06)',
                              borderRadius: 16,
                              padding: 12,
                            }}
                          >
                            <div style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7, width: '100%' }}>
                              <div style={{ color: '#fff', fontWeight: 700 }}>{d.name}</div>
                              <div style={{ flexDirection: 'row', alignItems: 'center', color: '#fff', fontWeight: 800 }}>
                                {rupees(d.value, 0)}
                                <span style={{ color: look.muted, fontWeight: 600, whiteSpace: 'pre' }}>
                                  {'  '}
                                  {pct.toFixed(0)}%{' '}
                                </span>
                                <ChevronRight size={14} color={look.muted} />
                              </div>
                            </div>
                            <div style={{ height: 8, borderRadius: 4, backgroundColor: look.track, width: '100%' }}>
                              <div
                                style={{ height: 8, borderRadius: 4, width: `${Math.max(pct, 2)}%`, backgroundColor: col }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                </>
              ) : (
                <Card>
                  <div style={{ color: look.muted, textAlign: 'center' }}>
                    No expenses in {data.currentMonthLabel || 'this period'}
                  </div>
                </Card>
              )}

              {period === 'monthly' && activeMonth && (
                <DailyChart
                  daily={daily}
                  label={activeMonth}
                  days={new Date(Number(activeMonth.slice(0, 4)), Number(activeMonth.slice(5, 7)), 0).getDate()}
                />
              )}

              <FlowChart data={data.trendData} />
            </div>
          )}
        </Stagger>
      </Screen>

      {pick && <CategorySheet name={pick} query={query} onClose={() => setPick(null)} />}
    </>
  );
}

function Stat({
  label,
  value,
  change,
  goodWhenUp,
  tone,
  show,
}: {
  label: string;
  value: number;
  change: number;
  goodWhenUp: boolean;
  tone: 'income' | 'expense' | 'balance';
  show: boolean;
}) {
  const up = change >= 0;
  const good = up === goodWhenUp;
  const col = good ? '#34d399' : '#fb7185';
  const Arrow = up ? TrendingUp : TrendingDown;
  const t = {
    income: { glow: '16,185,129', shade: '#173050', text: '#34d399' },
    expense: { glow: '244,63,94', shade: '#2e234c', text: '#fb7185' },
    balance: { glow: '99,102,241', shade: '#1f2459', text: '#a5b4fc' },
  }[tone];
  return (
    <div
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 18,
        borderRadius: 24,
        backgroundColor: t.shade,
        border: `1px solid ${look.cardBorder}`,
        boxShadow: `0 3px 6px rgba(${t.glow},0.3)`,
      }}
    >
      <div>
        <div style={{ color: look.muted, fontSize: 12, fontWeight: 700 }}>{label}</div>
        <div style={{ color: t.text, fontSize: 22, fontWeight: 800, marginTop: 3 }}>{rupees(value, 0)}</div>
      </div>
      {show && (
        <div style={{ alignItems: 'flex-end' }}>
          <div style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Arrow size={16} color={col} />
            <div style={{ color: col, fontWeight: 800 }}>{Math.abs(change).toFixed(0)}%</div>
          </div>
          <div style={{ color: look.muted, fontSize: 11, marginTop: 2 }}>vs last period</div>
        </div>
      )}
    </div>
  );
}

/** Bottom sheet: the transactions behind one category. */
function CategorySheet({ name, query, onClose }: { name: string; query: string; onClose: () => void }) {
  const [items, setItems] = useState<Txn[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const sep = query ? '&' : '?';
    axios
      .get<Txn[]>(`/api/analytics/category-transactions${query}${sep}category=${encodeURIComponent(name)}`)
      .then((r) => setItems(r.data))
      .catch((e: unknown) => setError(getErrorMessage(e, 'Could not load')));
  }, [name, query]);

  const sum = items?.reduce((s, t) => s + t.amount, 0) ?? 0;

  return (
    <Sheet onClose={onClose} maxHeight="75%">
      <div style={{ padding: 20, maxHeight: '75dvh' }}>
        <div style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>{name}</div>
            {items && (
              <div style={{ color: look.muted, marginTop: 2 }}>
                {items.length} transactions · {rupees(sum, 0)}
              </div>
            )}
          </div>
          <button onClick={onClose} aria-label="Close" style={{ display: 'flex' }}>
            <X color={look.muted} size={22} />
          </button>
        </div>
        {!items ? (
          error ? (
            <div style={{ color: '#fb7185' }}>{error}</div>
          ) : (
            <RowsSkeleton count={4} />
          )
        ) : (
          <div className="no-scrollbar" style={{ overflowY: 'auto', flexShrink: 1 }}>
            {items.map((t) => (
              <div
                key={t._id}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ color: '#fff', fontWeight: 700 }}>{t.notes || t.type}</div>
                  <div style={{ color: look.muted, fontSize: 12, marginTop: 2 }}>
                    {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div style={{ color: '#fb7185', fontWeight: 800 }}>{rupees(t.amount, 0)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Sheet>
  );
}
