'use client';

import axios from 'axios';
import { Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { monthLabel } from '../lib/format';
import { look } from '../lib/look';
import type { Txn } from '../lib/types';
import { alertDialog } from '../store/useDialogStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { useDataStore } from '../store/useDataStore';
import EditTransaction from '../ui/EditTransaction';
import { Reveal } from '../ui/Reveal';
import { Screen } from '../ui/Screen';
import { RowsSkeleton } from '../ui/Skeleton';
import { Total } from '../ui/Total';
import TransactionRow from '../ui/TransactionRow';

const FILTERS = ['All', 'Expense', 'Income'] as const;

function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** "Today", "Yesterday" or "Mon, 3 Dec". */
function dayTitle(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const y = new Date();
  y.setDate(now.getDate() - 1);
  if (dayKey(iso) === dayKey(now.toISOString())) return 'Today';
  if (dayKey(iso) === dayKey(y.toISOString())) return 'Yesterday';
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

export default function Transactions() {
  const [items, setItems] = useState<Txn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [editing, setEditing] = useState<Txn | null>(null);
  const [month, setMonth] = useState(''); // "" = latest month, "ALL" = everything

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get<Txn[]>('/api/transactions');
      setItems(data);
      setError('');
    } catch (e) {
      setError(getErrorMessage(e, 'Could not load transactions'));
    } finally {
      setLoading(false);
    }
  }, []);

  // Load when this page opens (new items may have been added)
  useEffect(() => {
    void load();
    void useCategoryStore
      .getState()
      .load()
      .catch(() => {});
  }, [load]);

  const months = useMemo(() => [...new Set(items.map((t) => t.date.slice(0, 7)))].sort().reverse(), [items]);
  const activeMonth = month || months[0] || 'ALL';

  const { sections, income, expense, count, revealOrder } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter(
      (t) =>
        (activeMonth === 'ALL' || t.date.startsWith(activeMonth)) &&
        (filter === 'All' || t.type === filter) &&
        (!q || t.category.toLowerCase().includes(q) || (t.notes ?? '').toLowerCase().includes(q) || String(t.amount).includes(q)),
    );
    const groups: { key: string; title: string; data: Txn[] }[] = [];
    let inc = 0;
    let exp = 0;
    for (const t of list) {
      if (t.type === 'Income') inc += t.amount;
      else exp += t.amount;
      const last = groups[groups.length - 1];
      if (last && last.key === dayKey(t.date)) last.data.push(t);
      else groups.push({ key: dayKey(t.date), title: dayTitle(t.date), data: [t] });
    }
    // First rows (across sections) get a staggered fade-in.
    const order = new Map<string, number>();
    groups
      .flatMap((g) => g.data)
      .slice(0, 12)
      .forEach((t, i) => order.set(t._id, i));
    return { sections: groups, income: inc, expense: exp, count: list.length, revealOrder: order };
  }, [items, query, filter, activeMonth]);

  const remove = (t: Txn) =>
    alertDialog('Delete transaction?', `${t.category} · ₹${t.amount}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.delete(`/api/transactions/${t._id}`);
            setItems((l) => l.filter((x) => x._id !== t._id));
            useDataStore.getState().bump();
          } catch (e) {
            alertDialog('Error', getErrorMessage(e, 'Could not delete'));
          }
        },
      },
    ]);

  return (
    <>
      <Screen gap={0} maxWidth={820}>
        <Reveal index={0} style={{ gap: 14, marginBottom: 8 }}>
          <div style={{ color: look.title, fontSize: 22, fontWeight: 800 }}>Transactions</div>

          {/* Month chips */}
          <div className="no-scrollbar" style={{ flexDirection: 'row', gap: 8, overflowX: 'auto' }}>
            {['ALL', ...months].map((m) => {
              const on = m === activeMonth;
              return (
                <button
                  key={m}
                  onClick={() => setMonth(m)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 999,
                    backgroundColor: on ? '#000' : 'rgba(255,255,255,0.08)',
                    color: on ? '#fff' : look.muted,
                    fontWeight: 700,
                    fontSize: 13,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {m === 'ALL' ? 'All time' : monthLabel(m)}
                </button>
              );
            })}
          </div>

          {/* Totals for what is shown */}
          <div style={{ flexDirection: 'row', gap: 10 }}>
            <Total label="Income" value={income} income />
            <Total label="Expenses" value={expense} income={false} />
          </div>

          <div
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              padding: '0 14px',
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.08)',
              border: `1px solid ${look.cardBorder}`,
            }}
          >
            <Search size={18} color={look.muted} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search category, note or amount"
              style={{ flex: 1, color: '#fff', padding: '13px 0', fontSize: 14 }}
            />
          </div>
          <div style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 999,
                  backgroundColor: filter === f ? '#000' : 'rgba(255,255,255,0.08)',
                  color: filter === f ? '#fff' : look.muted,
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {f}
              </button>
            ))}
            <div style={{ color: look.muted, fontSize: 12, marginLeft: 'auto' }}>{count} total</div>
          </div>
        </Reveal>

        {sections.length === 0 &&
          (loading ? (
            <RowsSkeleton count={7} />
          ) : (
            <div style={{ color: error ? '#fb7185' : look.muted, textAlign: 'center', marginTop: 40 }}>
              {error || 'No transactions found'}
            </div>
          ))}

        {sections.map((section) => (
          <div key={section.key}>
            <div
              style={{
                color: look.muted,
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 1,
                textTransform: 'uppercase',
                marginTop: 16,
                marginBottom: 8,
                marginLeft: 4,
              }}
            >
              {section.title}
            </div>
            {section.data.map((t) => {
              const row = <TransactionRow t={t} onPress={() => setEditing(t)} onLongPress={() => remove(t)} />;
              // Only the first rows fade in one by one; the rest just appear.
              const i = revealOrder.get(t._id);
              return i === undefined ? <div key={t._id}>{row}</div> : <Reveal key={t._id} index={i + 1}>{row}</Reveal>;
            })}
          </div>
        ))}
      </Screen>
      {editing && (
        <EditTransaction
          txn={editing}
          onClose={() => setEditing(null)}
          onDelete={() => {
            const t = editing;
            setEditing(null);
            setTimeout(() => remove(t), 300);
          }}
          onSaved={() => {
            setEditing(null);
            useDataStore.getState().bump();
            void load();
          }}
        />
      )}
    </>
  );
}
