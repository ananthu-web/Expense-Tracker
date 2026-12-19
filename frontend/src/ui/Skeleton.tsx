'use client';

import type { CSSProperties, ReactNode } from 'react';

const BASE = 'rgba(255,255,255,0.07)';

/** A grey placeholder shape with a soft light sweeping across it. */
export function Bone({ w = '100%', h, r = 10, style }: { w?: number | string; h: number; r?: number; style?: CSSProperties }) {
  return (
    <div style={{ width: w, height: h, borderRadius: r, backgroundColor: BASE, overflow: 'hidden', ...style }}>
      <style>{`@keyframes boneSweep{from{transform:translateX(-220px)}to{transform:translateX(420px)}}`}</style>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 160,
          background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.09), transparent)',
          animation: 'boneSweep 1300ms ease-in-out infinite',
        }}
      />
    </div>
  );
}

/** Card frame matching the dashboard cards, for skeletons. */
function Frame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        borderRadius: 28,
        padding: 20,
        backgroundColor: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        gap: 12,
      }}
    >
      {children}
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: '12px 0' }}>
      <Bone w={42} h={42} r={21} />
      <div style={{ flex: 1, gap: 7 }}>
        <Bone w="55%" h={12} r={6} />
        <Bone w="35%" h={10} r={5} />
      </div>
      <Bone w={64} h={14} r={7} />
    </div>
  );
}

export function RowsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div>
      {Array.from({ length: count }, (_, i) => (
        <RowSkeleton key={i} />
      ))}
    </div>
  );
}

const donutRow = (
  <div style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
    <Bone w={130} h={100} r={50} />
    <div style={{ flex: 1, gap: 10 }}>
      {[0, 1, 2, 3].map((i) => (
        <Bone key={i} h={12} r={6} />
      ))}
    </div>
  </div>
);

/** Home while the dashboard loads: balance card, insights, two charts. */
export function HomeSkeleton() {
  return (
    <div style={{ gap: 18 }}>
      <div style={{ flexDirection: 'row', gap: 8 }}>
        {[86, 86, 86, 60].map((w, i) => (
          <Bone key={i} w={w} h={34} r={17} />
        ))}
      </div>
      <Bone h={170} r={32} />
      <div style={{ gap: 10 }}>
        <Bone w={130} h={14} r={7} />
        <div style={{ flexDirection: 'row', gap: 12 }}>
          <Bone w="62%" h={92} r={22} />
          <Bone w="34%" h={92} r={22} />
        </div>
      </div>
      <Frame>
        <Bone w={160} h={14} r={7} />
        {donutRow}
      </Frame>
      <Frame>
        <Bone w={120} h={14} r={7} />
        <div style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 150 }}>
          {[70, 110, 90, 130, 80, 100].map((h, i) => (
            <Bone key={i} w={16} h={h} r={5} />
          ))}
        </div>
      </Frame>
    </div>
  );
}

/** Analytics while it loads: totals row and chart cards. */
export function AnalyticsSkeleton() {
  return (
    <div style={{ gap: 16 }}>
      <div style={{ flexDirection: 'row', gap: 10 }}>
        {[0, 1, 2].map((i) => (
          <Bone key={i} w="31%" h={78} r={20} />
        ))}
      </div>
      <Frame>
        <Bone w={150} h={14} r={7} />
        <Bone h={160} r={16} />
      </Frame>
      <Frame>
        <Bone w={170} h={14} r={7} />
        {donutRow}
      </Frame>
    </div>
  );
}
