'use client';

import { LogOut, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { BRAND_D, look } from '../lib/look';
import { useAppStore } from '../store/useAppStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { alertDialog } from '../store/useDialogStore';
import { NameCard, PasswordCard } from '../ui/AccountForms';
import { Stagger } from '../ui/Reveal';
import { Screen } from '../ui/Screen';
import { Spinner } from '../ui/Spinner';

const card = {
  backgroundColor: look.solid,
  border: `1px solid ${look.cardBorder}`,
  borderRadius: 28,
  padding: 20,
} as const;

export default function Account() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const items = useCategoryStore((s) => s.items);
  const loaded = useCategoryStore((s) => s.loaded);
  const [type, setType] = useState<'Expense' | 'Income'>('Expense');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    useCategoryStore
      .getState()
      .load()
      .catch((e) => setError(getErrorMessage(e, 'Couldn’t load categories')));
  }, []);

  const list = items.filter((c) => c.type === type);
  const accent = type === 'Expense' ? '#f43f5e' : '#10b981';

  const add = async () => {
    const value = name.trim();
    if (!value) return;
    setBusy(true);
    setError('');
    try {
      await useCategoryStore.getState().add(value, type);
      setName('');
    } catch (e) {
      setError(getErrorMessage(e, 'Couldn’t add category'));
    } finally {
      setBusy(false);
    }
  };

  const remove = (id: string, label: string) =>
    alertDialog(
      `Delete "${label}"?`,
      'It will be removed from the category list. Transactions you already saved keep this category.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            useCategoryStore
              .getState()
              .remove(id)
              .catch((e) => setError(getErrorMessage(e, 'Couldn’t delete category'))),
        },
      ],
    );

  const logout = () => {
    useAppStore.getState().logout();
    router.replace('/login');
  };

  return (
    <Screen gap={18} maxWidth={720}>
      <Stagger>
        <div style={{ color: look.title, fontSize: 22, fontWeight: 800 }}>Account</div>

        {/* Profile */}
        <div style={{ ...card, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              alignItems: 'center',
              justifyContent: 'center',
              background: BRAND_D,
              color: '#fff',
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            {user?.name?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: look.title, fontSize: 17, fontWeight: 800 }}>{user?.name}</div>
            <div style={{ color: look.muted, marginTop: 2 }}>{user?.email}</div>
          </div>
        </div>

        <NameCard />
        <PasswordCard />

        {/* Categories */}
        <div style={{ ...card, gap: 14 }}>
          <div style={{ color: look.title, fontWeight: 800, fontSize: 16 }}>Categories</div>

          <div style={{ flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.25)' }}>
            {(['Expense', 'Income'] as const).map((t) => {
              const on = type === t;
              return (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '9px 0',
                    borderRadius: 12,
                    backgroundColor: on ? (t === 'Expense' ? '#f43f5e' : '#10b981') : 'transparent',
                    fontWeight: 700,
                    color: on ? '#fff' : look.muted,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {!loaded ? (
            <div style={{ alignItems: 'center' }}>
              <Spinner color={look.accent} />
            </div>
          ) : list.length === 0 ? (
            <div style={{ color: look.muted }}>No categories yet.</div>
          ) : (
            <div style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {list.map((c) => (
                <div
                  key={c._id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 8px 7px 12px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  }}
                >
                  <div style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                  <button
                    onClick={() => remove(c._id, c.name)}
                    aria-label={`Delete ${c.name}`}
                    style={{ display: 'flex' }}
                  >
                    <X size={14} color={look.muted} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ flexDirection: 'row', gap: 10 }}>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && void add()}
              placeholder={`New ${type.toLowerCase()} category`}
              maxLength={30}
              style={{
                flex: 1,
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                padding: '12px 14px',
                borderRadius: 16,
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
              }}
            />
            <button
              onClick={add}
              disabled={busy || !name.trim()}
              style={{
                width: 48,
                borderRadius: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: accent,
                opacity: busy || !name.trim() ? 0.45 : 1,
              }}
            >
              {busy ? <Spinner /> : <Plus size={22} color="#fff" />}
            </button>
          </div>

          {error !== '' && <div style={{ color: '#fb7185', fontWeight: 600 }}>{error}</div>}
        </div>

        {/* Log out */}
        <button
          onClick={logout}
          style={{
            ...card,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            padding: '16px 20px',
          }}
        >
          <LogOut size={18} color="#fb7185" />
          <div style={{ color: '#fb7185', fontWeight: 800 }}>Log out</div>
        </button>
      </Stagger>
    </Screen>
  );
}
