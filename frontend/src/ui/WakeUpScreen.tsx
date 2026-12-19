'use client';

import axios from 'axios';
import { DatabaseZap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND_D, BRAND_H } from '../lib/look';
import { useAppStore } from '../store/useAppStore';
import { Spinner } from './Spinner';

const EXPECTED_MS = 50000; // Render cold start usually takes about this long

/**
 * Full-screen "Waking up the server" overlay. The free Render backend sleeps
 * when idle; while it does not answer /ping this stays on screen.
 */
export function WakeUpScreen() {
  const isServerAwake = useAppStore((s) => s.isServerAwake);
  const setServerAwake = useAppStore((s) => s.setServerAwake);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isServerAwake) return;
    const t0 = Date.now();
    const timer = setInterval(() => {
      const p = Math.min((Date.now() - t0) / EXPECTED_MS, 1);
      setProgress(0.95 * (1 - (1 - p) * (1 - p)));
    }, 100);
    return () => {
      clearInterval(timer);
      setProgress(0);
    };
  }, [isServerAwake]);

  // Keep pinging until the server answers
  useEffect(() => {
    if (isServerAwake) return;
    let busy = false;
    const ping = async () => {
      if (busy) return;
      busy = true;
      try {
        await axios.get('/ping', { timeout: 3000 });
        setServerAwake(true);
      } catch {
        /* still asleep */
      } finally {
        busy = false;
      }
    };
    void ping();
    const id = setInterval(ping, 5000);
    return () => clearInterval(id);
  }, [isServerAwake, setServerAwake]);

  if (isServerAwake) return null;
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 90,
        backgroundColor: 'rgba(12,16,38,0.94)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <style>{`
        @keyframes wakeIcon{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
        @keyframes wakeText{0%,100%{opacity:.6}50%{opacity:1}}
      `}</style>
      <div
        style={{
          width: '100%',
          maxWidth: 360,
          borderRadius: 32,
          padding: 28,
          backgroundColor: '#18204a',
          border: '1px solid rgba(255,255,255,0.12)',
          alignItems: 'center',
        }}
      >
        <div style={{ marginBottom: 22, animation: 'wakeIcon 1800ms linear infinite' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              background: BRAND_D,
            }}
          >
            <DatabaseZap size={30} color="#fff" />
          </div>
        </div>

        <div style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>Waking up the server…</div>
        <div
          style={{
            color: 'rgba(255,255,255,0.65)',
            fontSize: 14,
            fontWeight: 500,
            textAlign: 'center',
            marginTop: 8,
            marginBottom: 22,
            lineHeight: '20px',
            animation: 'wakeText 1800ms linear infinite',
          }}
        >
          To keep this app free, the server sleeps when nobody is using it. We&apos;re starting it back up. This usually
          takes about 50 seconds.
        </div>

        <div
          style={{
            height: 8,
            width: '100%',
            borderRadius: 4,
            backgroundColor: 'rgba(255,255,255,0.1)',
            overflow: 'hidden',
            marginBottom: 16,
          }}
        >
          <div style={{ height: '100%', width: `${progress * 100}%` }}>
            <div style={{ flex: 1, borderRadius: 4, background: BRAND_H }} />
          </div>
        </div>

        <div style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Spinner color="#a5b4fc" size={16} />
          <div style={{ color: '#a5b4fc', fontSize: 13, fontWeight: 700 }}>Establishing connection…</div>
        </div>
      </div>
    </div>
  );
}
