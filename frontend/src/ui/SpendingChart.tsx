'use client';

import { animate } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { rupees } from '../lib/format';
import { look, PIE_COLORS } from '../lib/look';
import { useTween } from '../lib/useTween';
import { Card } from './Card';

const SIZE = 150; // ring width
const STROKE = 26;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;
const TILT = 0.58; // squash the ring vertically to look tilted back
const DEPTH = 14; // thickness of the 3D ring
const TOP_H = SIZE * TILT; // height of the top face
const SIDE_STEP = 3;
const POP = 9; // how far a tapped slice moves out

/** Darken a #rrggbb colour (f = 1 keeps it, 0 makes it black). */
function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * f);
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

export function SpendingChart({
  data,
  onSelect,
  playKey = 1,
}: {
  data: { name: string; value: number }[];
  onSelect?: (name: string) => void;
  /** Change this number to replay the sweep-in; 0 keeps the ring empty. */
  playKey?: number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const starts = data.reduce<number[]>((acc, d, i) => [...acc, (acc[i] ?? 0) + (d.value / total) * C], [0]);

  const [sel, setSel] = useState(-1);
  const [pop, setPop] = useState(0);
  const popAnim = useRef<{ stop: () => void } | null>(null);
  const progress = useTween(playKey > 0, playKey, 1000);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => () => popAnim.current?.stop(), []);

  /** Tap on the ring: find which slice was hit (undo the tilt first). */
  const pick = (x: number, y: number) => {
    const dx = x - SIZE / 2;
    const dy = (y - TOP_H / 2) / TILT;
    const dist = Math.hypot(dx, dy);
    let hit = -1;
    if (dist >= R - STROKE && dist <= R + STROKE) {
      const a = (Math.atan2(dy, dx) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
      const pos = (a / (2 * Math.PI)) * C;
      hit = data.findIndex((_, i) => pos >= starts[i] && pos < starts[i + 1]);
    }
    const next = hit === sel ? -1 : hit;
    setSel(next);
    popAnim.current?.stop();
    setPop(0);
    if (next >= 0)
      popAnim.current = animate(0, 1, {
        type: 'spring',
        damping: 9,
        stiffness: 160,
        onUpdate: setPop,
      });
  };

  const layers = [...Array.from({ length: Math.floor(DEPTH / SIDE_STEP) }, (_, k) => DEPTH - k * SIDE_STEP), 0];

  return (
    <Card>
      <div style={{ color: look.title, fontWeight: 700, marginBottom: 14 }}>Spending Breakdown</div>
      {onSelect && (
        <div style={{ color: look.muted, fontSize: 12, marginTop: -8, marginBottom: 12 }}>
          Tap a category to see its transactions
        </div>
      )}
      <div style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <div
          ref={ring}
          onClick={(e) => {
            const r = ring.current?.getBoundingClientRect();
            if (r) pick(e.clientX - r.left, e.clientY - r.top);
          }}
          style={{ width: SIZE, height: TOP_H + DEPTH, cursor: 'pointer' }}
        >
          <svg width={SIZE} height={TOP_H + DEPTH} style={{ pointerEvents: 'none' }}>
            {/* Floor shadow */}
            <ellipse
              cx={SIZE / 2}
              cy={TOP_H / 2 + DEPTH + 3}
              rx={SIZE / 2 - 6}
              ry={TOP_H / 2 - 2}
              fill="#000"
              opacity={0.35}
            />
            {/* Stacked darker copies give the ring its thickness, then the top face */}
            {layers.map((dy) => (
              <g key={dy} transform={`matrix(1 0 0 ${TILT} 0 ${dy})`}>
                <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
                  <circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    stroke={dy === 0 ? 'rgba(255,255,255,0.06)' : '#0a0f26'}
                    strokeWidth={STROKE}
                    fill="none"
                  />
                  {data.map((d, i) => {
                    const len = (d.value / total) * C;
                    const color = PIE_COLORS[i % PIE_COLORS.length];
                    const vis = Math.min(Math.max(progress * C - starts[i], 0), len);
                    const mid = ((starts[i] + len / 2) / C) * 2 * Math.PI;
                    const k = sel === i ? pop : 0;
                    return (
                      <circle
                        key={d.name}
                        cx={SIZE / 2 + Math.cos(mid) * POP * k}
                        cy={SIZE / 2 + Math.sin(mid) * POP * k}
                        r={R}
                        stroke={dy === 0 ? color : shade(color, 0.5)}
                        strokeWidth={STROKE}
                        fill="none"
                        strokeDashoffset={-starts[i]}
                        strokeDasharray={`${Math.max(vis - 3, 0)} ${C}`}
                      />
                    );
                  })}
                </g>
              </g>
            ))}
          </svg>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: TOP_H,
              alignItems: 'center',
              justifyContent: 'center',
              padding: `0 ${STROKE + 10}px`,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                color: look.muted,
                fontSize: 10,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis', display: 'block',
              }}
            >
              {sel >= 0 && data[sel] ? data[sel].name : 'Total spent'}
            </div>
            <div style={{ color: '#fff', fontSize: 16, fontWeight: 800, marginTop: 2, whiteSpace: 'nowrap' }}>
              {rupees(sel >= 0 && data[sel] ? data[sel].value : total, 0)}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, gap: onSelect ? 6 : 9 }}>
          {data.slice(0, 6).map((d, i) => {
            const rowStyle = onSelect
              ? { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: '7px 5px 7px 9px' }
              : {};
            return (
              <button
                key={d.name}
                disabled={!onSelect}
                onClick={() => onSelect?.(d.name)}
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  ...rowStyle,
                }}
              >
                <div style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}>
                  <div
                    style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  <div
                    style={{
                      color: look.text,
                      fontSize: 12,
                      fontWeight: 600,
                      flexShrink: 1,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis', display: 'block',
                    }}
                  >
                    {d.name}
                  </div>
                </div>
                <div style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                  <div style={{ color: look.title, fontSize: 12, fontWeight: 700 }}>{rupees(d.value, 0)}</div>
                  {onSelect && <ChevronRight size={14} color={look.muted} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
