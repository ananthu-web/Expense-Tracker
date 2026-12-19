'use client';

import axios from 'axios';
import { Check } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { getErrorMessage } from '../lib/api';
import { look } from '../lib/look';
import { useAppStore } from '../store/useAppStore';
import { Spinner } from './Spinner';

const card: CSSProperties = {
  backgroundColor: look.solid,
  border: `1px solid ${look.cardBorder}`,
  borderRadius: 28,
  padding: 20,
  gap: 12,
};

const box: CSSProperties = {
  backgroundColor: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 16,
  padding: '13px 16px',
  color: '#fff',
  fontWeight: 600,
  fontSize: 14,
  width: '100%',
};

function Message({ error, ok }: { error: string; ok: string }) {
  if (!error && !ok) return null;
  return <div style={{ color: error ? '#fb7185' : '#34d399', fontWeight: 600, fontSize: 13 }}>{error || ok}</div>;
}

function SaveButton({
  label,
  busy,
  disabled,
  onPress,
}: {
  label: string;
  busy: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const off = busy || disabled;
  return (
    <button
      onClick={onPress}
      disabled={off}
      style={{
        opacity: off ? 0.45 : 1,
        borderRadius: 16,
        backgroundColor: '#6366f1',
        padding: '14px 0',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        color: '#fff',
        fontWeight: 800,
        fontSize: 14,
      }}
    >
      {busy ? (
        <Spinner />
      ) : (
        <>
          <Check size={17} color="#fff" />
          {label}
        </>
      )}
    </button>
  );
}

/** Change the display name. */
export function NameCard() {
  const user = useAppStore((s) => s.user);
  const token = useAppStore((s) => s.token);
  const [name, setName] = useState(user?.name ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const save = async () => {
    setBusy(true);
    setError('');
    setOk('');
    try {
      const { data } = await axios.put<{ name: string; email: string; token: string }>('/api/auth/profile', {
        name: name.trim(),
      });
      useAppStore.getState().setAuth({ name: data.name, email: data.email }, data.token || token || '');
      setOk('Name updated');
    } catch (e) {
      setError(getErrorMessage(e, 'Couldn’t update name'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={card}>
      <div style={{ color: look.title, fontWeight: 800, fontSize: 16 }}>Edit name</div>
      <input
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setOk('');
        }}
        placeholder="Your name"
        style={box}
      />
      <Message error={error} ok={ok} />
      <SaveButton label="Save name" busy={busy} disabled={!name.trim() || name.trim() === user?.name} onPress={save} />
    </div>
  );
}

/** Set a new password. */
export function PasswordCard() {
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const save = async () => {
    if (next.length < 6) return setError('New password needs 6+ characters');
    if (next !== again) return setError('New passwords don’t match');
    setBusy(true);
    setError('');
    setOk('');
    try {
      await axios.put('/api/auth/password', { newPassword: next });
      setOk('Password changed');
      setNext('');
      setAgain('');
    } catch (e) {
      setError(getErrorMessage(e, 'Couldn’t change password'));
    } finally {
      setBusy(false);
    }
  };

  const field = (value: string, set: (t: string) => void, placeholder: string) => (
    <input
      value={value}
      onChange={(e) => {
        set(e.target.value);
        setError('');
        setOk('');
      }}
      placeholder={placeholder}
      type="password"
      autoCapitalize="none"
      style={box}
    />
  );

  return (
    <div style={card}>
      <div style={{ color: look.title, fontWeight: 800, fontSize: 16 }}>Reset password</div>
      {field(next, setNext, 'New password')}
      {field(again, setAgain, 'Confirm new password')}
      <Message error={error} ok={ok} />
      <SaveButton label="Update password" busy={busy} disabled={!next || !again} onPress={save} />
    </div>
  );
}
