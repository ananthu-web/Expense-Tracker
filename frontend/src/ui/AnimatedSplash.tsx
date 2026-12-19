'use client';

import { useEffect, useState } from 'react';

const SHOW_MS = 2000;
const FADE_MS = 400;
const LOGO_W = 130;
const LOGO_H = 124; // cropped logo is 509x485
const LIFT = 55; // group sits this far above centre so logo + text look centred

function Dot({ delay }: { delay: number }) {
  return (
    <div
      style={{
        width: 9,
        height: 9,
        borderRadius: 5,
        backgroundColor: '#fff',
        animation: `splashDot 760ms linear ${delay}ms infinite`,
      }}
    />
  );
}

/** Launch splash: indigo screen, logo, title fades in, dots load, then fades out. */
export function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const [out, setOut] = useState(false);

  useEffect(() => {
    const a = setTimeout(() => setOut(true), SHOW_MS);
    const b = setTimeout(onDone, SHOW_MS + FADE_MS);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [onDone]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 100,
        alignItems: 'center',
        backgroundColor: '#4f46e5',
        opacity: out ? 0 : 1,
        transition: `opacity ${FADE_MS}ms linear`,
      }}
    >
      <style>{`
        @keyframes splashDot{0%{opacity:.35;transform:translateY(0) scale(1)}50%{opacity:1;transform:translateY(-7px) scale(1.25)}100%{opacity:.35;transform:translateY(0) scale(1)}}
        @keyframes splashTitle{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#4f46e5',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateY(${-LIFT}px)`,
          }}
        >
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/splash-icon.png" alt="" style={{ width: LOGO_W, height: LOGO_H, objectFit: 'contain' }} />
          </div>
          <div style={{ position: 'absolute', top: '50%', marginTop: LOGO_H / 2 + 16, alignItems: 'center' }}>
            <div
              style={{
                alignItems: 'center',
                opacity: 0,
                animation: 'splashTitle 450ms linear 300ms forwards',
              }}
            >
              <div style={{ color: '#fff', fontSize: 26, fontWeight: 800 }}>ExpenseTrack</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 4 }}>Take control of your money</div>
            </div>
            <div style={{ flexDirection: 'row', gap: 9, marginTop: 30 }}>
              <Dot delay={0} />
              <Dot delay={150} />
              <Dot delay={300} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
