'use client';

import axios from 'axios';
import { X } from 'lucide-react';
import { useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { fromYmd, ymd } from '../lib/format';
import { look } from '../lib/look';
import type { Txn } from '../lib/types';
import { useCategoryStore } from '../store/useCategoryStore';
import { DateField } from './DateField';
import { Sheet } from './Sheet';
import { Spinner } from './Spinner';

const box = {
  backgroundColor: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 18,
  padding: '13px 16px',
} as const;

/** Bottom sheet to change a saved transaction. */
export default function EditTransaction({
  txn,
  onClose,
  onSaved,
  onDelete,
}: {
  txn: Txn;
  onClose: () => void;
  onSaved: () => void;
  onDelete: () => void;
}) {
  const items = useCategoryStore((s) => s.items);
  const [type, setType] = useState(txn.type);
  const [amount, setAmount] = useState(String(txn.amount));
  const [category, setCategory] = useState(txn.category);
  const [notes, setNotes] = useState(txn.notes ?? '');
  const [date, setDate] = useState(fromYmd(txn.date.slice(0, 10)));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const accent = type === 'Expense' ? '#f43f5e' : '#10b981';
  const names = items.filter((c) => c.type === type).map((c) => c.name);
  // Keep the current category visible even if it was deleted from the list
  const cats = category && !names.includes(category) ? [category, ...names] : names;

  const save = async () => {
    const value = parseFloat(amount);
    if (!value || value <= 0) return setError('Enter a valid amount');
    setLoading(true);
    try {
      await axios.put(`/api/transactions/${txn._id}`, {
        type,
        amount: value,
        category,
        date: ymd(date),
        notes: notes.trim(),
      });
      onSaved();
    } catch (e) {
      setError(getErrorMessage(e, 'Failed to update'));
      setLoading(false);
    }
  };

  return (
    <Sheet onClose={onClose}>
      <div className="no-scrollbar" style={{ padding: 20, gap: 16, paddingBottom: 40, overflowY: 'auto' }}>
        <div style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>Edit Transaction</div>
          <button onClick={onClose} aria-label="Close" style={{ display: 'flex' }}>
            <X color={look.muted} size={22} />
          </button>
        </div>

        <div style={{ flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.25)' }}>
          {(['Expense', 'Income'] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setType(t);
                setCategory('');
              }}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                padding: '10px 0',
                borderRadius: 12,
                backgroundColor: type === t ? (t === 'Expense' ? '#f43f5e' : '#10b981') : 'transparent',
                fontWeight: 700,
                color: type === t ? '#fff' : look.muted,
              }}
            >
              {t}
            </button>
          ))}
        </div>

        <input
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value.replace(/[^0-9.]/g, ''));
            setError('');
          }}
          inputMode="decimal"
          placeholder="Amount"
          style={{ ...box, fontSize: 26, fontWeight: 800, color: '#fff' }}
        />

        <div
          style={{
            ...box,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 8,
            paddingBottom: 8,
          }}
        >
          <DateField value={date} onChange={setDate} max={new Date()} />
        </div>

        <div style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              style={{
                width: 'calc(31.5% - 0.5px)',
                display: 'block',
                textAlign: 'center',
                padding: '10px 4px',
                borderRadius: 14,
                backgroundColor: category === c ? accent : 'rgba(255,255,255,0.08)',
                fontSize: 12,
                fontWeight: 700,
                color: category === c ? '#fff' : 'rgba(255,255,255,0.8)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Note (optional)"
          style={{ ...box, color: '#fff', fontWeight: 600 }}
        />

        {error !== '' && <div style={{ color: '#fb7185', fontWeight: 600 }}>{error}</div>}

        <button
          onClick={save}
          disabled={loading || !category}
          style={{
            opacity: loading || !category ? 0.45 : 1,
            borderRadius: 20,
            backgroundColor: accent,
            padding: '16px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 800,
            fontSize: 16,
          }}
        >
          {loading ? <Spinner /> : 'Save changes'}
        </button>
        <button
          onClick={onDelete}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 0', color: '#fb7185', fontWeight: 700 }}
        >
          Delete transaction
        </button>
      </div>
    </Sheet>
  );
}
