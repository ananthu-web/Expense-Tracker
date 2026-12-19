'use client';

import { Eye, EyeOff, type LucideIcon } from 'lucide-react';
import { useState, type KeyboardEvent, type Ref } from 'react';

/** Labelled input with an icon, glowing ring on focus and (for passwords) a show/hide eye. */
export function Field({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  secure,
  onEnter,
  inputRef,
  type = 'text',
  autoComplete,
}: {
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (t: string) => void;
  placeholder: string;
  secure?: boolean;
  onEnter?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  type?: 'text' | 'email';
  autoComplete?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') onEnter?.();
  };
  return (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          marginBottom: 8,
          fontSize: 12,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'rgba(255,255,255,0.6)',
        }}
      >
        {label}
      </div>
      <div>
        {/* glow that fades in around the focused field */}
        <div
          style={{
            position: 'absolute',
            top: -3,
            left: -3,
            right: -3,
            bottom: -3,
            borderRadius: 21,
            border: '2px solid #7c8cff',
            opacity: focused ? 1 : 0,
            transform: `scale(${focused ? 1 : 0.98})`,
            transition: 'opacity 180ms linear, transform 180ms linear',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            height: 56,
            borderRadius: 18,
            padding: '0 16px',
            backgroundColor: focused ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.09)',
            border: `1px solid ${focused ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.14)'}`,
          }}
        >
          <Icon size={20} color={focused ? '#ffffff' : 'rgba(255,255,255,0.55)'} />
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            type={secure && !shown ? 'password' : type}
            autoComplete={autoComplete}
            autoCorrect="off"
            autoCapitalize="none"
            onKeyDown={onKey}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{ flex: 1, marginLeft: 12, fontSize: 16, fontWeight: 500, color: '#ffffff', height: '100%' }}
          />
          {secure && (
            <button type="button" onClick={() => setShown((s) => !s)} aria-label="Show or hide password" style={{ display: 'flex' }}>
              {shown ? <EyeOff size={20} color="rgba(255,255,255,0.6)" /> : <Eye size={20} color="rgba(255,255,255,0.6)" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
