'use client';

import axios from 'axios';
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { ymd } from '../lib/format';
import { look } from '../lib/look';
import { useCategoryStore } from '../store/useCategoryStore';
import { useDataStore } from '../store/useDataStore';
import { alertDialog } from '../store/useDialogStore';
import { useOfflineStore } from '../store/useOfflineStore';
import { Label } from '../ui/Card';
import { DateField } from '../ui/DateField';
import { Stagger } from '../ui/Reveal';
import { Screen } from '../ui/Screen';
import { Spinner } from '../ui/Spinner';

const HINTS: Record<string, string> = {
  Entertainment: 'e.g., Movie, Concert, Gaming...',
  Creditors: 'Who do you owe? (e.g., John, Bank)',
  Debtors: 'Who owes you? (e.g., Alice, Client)',
  Bills: 'What kind of bill? (Electricity, Water)',
  Food: 'e.g., Groceries, Restaurant, Snacks',
  Shopping: 'e.g., Clothes, Electronics...',
  'Personal Care': 'e.g., Salon, Skincare, Cosmetics...',
  'Health & Fitness': 'e.g., Gym, Yoga, Supplement...',
};

const box = {
  backgroundColor: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 18,
} as const;

export default function Add() {
  const router = useRouter();
  const [type, setType] = useState<'Expense' | 'Income'>('Expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const items = useCategoryStore((s) => s.items);

  // Re-read the list whenever this page is opened (it may have changed in Account)
  useEffect(() => {
    void useCategoryStore
      .getState()
      .load()
      .catch(() => {});
  }, []);

  const isExpense = type === 'Expense';
  const accent = isExpense ? '#f43f5e' : '#10b981';
  const categories = items.filter((c) => c.type === type).map((c) => c.name);

  const pickType = (t: 'Expense' | 'Income') => {
    setType(t);
    setCategory('');
  };

  const save = async () => {
    const value = parseFloat(amount);
    if (!value || value <= 0) return setError('Enter a valid amount');
    if (!category) return setError('Please select a category');
    setError('');
    setLoading(true);
    const body = { type, amount: value, category, date: ymd(date), notes: notes.trim() };
    try {
      try {
        await axios.post('/api/transactions', body);
        useDataStore.getState().bump();
      } catch (e) {
        // No response from the server = offline: keep it on the device
        if (axios.isAxiosError(e) && !e.response) {
          useOfflineStore.getState().enqueue(body);
          alertDialog('Saved offline', "No internet. It will sync when you're back online.");
        } else throw e;
      }
      setAmount('');
      setCategory('');
      setNotes('');
      setDate(new Date());
      router.push('/');
    } catch (e) {
      setError(getErrorMessage(e, 'Failed to save transaction'));
    } finally {
      setLoading(false);
    }
  };

  const disabled = loading || !amount || !category;

  return (
    <Screen gap={18} maxWidth={720}>
      <Stagger>
        <div style={{ color: look.title, fontSize: 22, fontWeight: 800 }}>Add Transaction</div>

        {/* Type toggle */}
        <div style={{ flexDirection: 'row', padding: 4, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.25)' }}>
          {(['Expense', 'Income'] as const).map((t) => {
            const on = type === t;
            const Icon = t === 'Expense' ? TrendingDown : TrendingUp;
            return (
              <button
                key={t}
                onClick={() => pickType(t)}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '11px 0',
                  borderRadius: 14,
                  backgroundColor: on ? (t === 'Expense' ? '#f43f5e' : '#10b981') : 'transparent',
                  fontWeight: 700,
                  color: on ? '#fff' : look.muted,
                }}
              >
                <Icon size={16} color={on ? '#fff' : look.muted} />
                {t}
              </button>
            );
          })}
        </div>

        {/* Amount */}
        <div
          style={{
            ...box,
            flexDirection: 'row',
            alignItems: 'center',
            padding: '0 16px',
            borderColor: amount ? accent : 'rgba(255,255,255,0.14)',
          }}
        >
          <div style={{ color: look.muted, fontSize: 26, fontWeight: 600 }}>₹</div>
          <input
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value.replace(/[^0-9.]/g, ''));
              setError('');
            }}
            placeholder="0.00"
            inputMode="decimal"
            style={{
              flex: 1,
              width: '100%',
              color: '#fff',
              fontSize: 32,
              fontWeight: 800,
              padding: '14px 0 14px 8px',
            }}
          />
        </div>

        {/* Date */}
        <div style={{ gap: 8 }}>
          <Label text="DATE" />
          <div
            style={{
              ...box,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 16px',
            }}
          >
            <DateField value={date} onChange={setDate} max={new Date()} />
          </div>
        </div>

        {/* Category */}
        <div style={{ gap: 8 }}>
          <Label text="CATEGORY" />
          {categories.length === 0 && (
            <div style={{ color: look.muted, fontSize: 13 }}>No categories yet. Add some in Account → Categories.</div>
          )}
          <div style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((c) => {
              const on = category === c;
              return (
                <button
                  key={c}
                  onClick={() => {
                    setCategory(c);
                    setError('');
                  }}
                  style={{
                    width: 'calc(31.5% - 0.5px)',
                    display: 'block',
                    textAlign: 'center',
                    padding: '10px 4px',
                    borderRadius: 14,
                    backgroundColor: on ? accent : 'rgba(255,255,255,0.08)',
                    fontSize: 12,
                    fontWeight: 700,
                    color: on ? '#fff' : 'rgba(255,255,255,0.8)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={HINTS[category] ?? 'Add a note... (optional)'}
            style={{ ...box, color: '#fff', fontWeight: 600, fontSize: 15, padding: '13px 16px' }}
          />
        </div>

        {error !== '' && <div style={{ color: '#fb7185', fontWeight: 600 }}>{error}</div>}

        {/* Save */}
        <button
          onClick={save}
          disabled={disabled}
          style={{
            opacity: disabled ? 0.45 : 1,
            borderRadius: 20,
            backgroundColor: accent,
            padding: '16px 0',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: `0 6px 14px ${accent}80`,
            color: '#fff',
            fontWeight: 800,
            fontSize: 16,
          }}
        >
          {loading ? (
            <Spinner />
          ) : (
            <>
              Save {type}
              <ArrowRight size={18} color="#fff" />
            </>
          )}
        </button>
      </Stagger>
    </Screen>
  );
}
