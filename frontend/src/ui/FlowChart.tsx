'use client';

import { useState } from 'react';
import { rupees } from '../lib/format';
import { look } from '../lib/look';
import { useTween } from '../lib/useTween';
import { useWidth } from '../lib/useWidth';
import { Card } from './Card';

const H = 190;
const BASE = 24; // room for month labels
const LEFT = 36; // room for the ₹ scale
// Depth of the 3D bars: how far the top and side faces extend right / up.
const DX = 5;
const DY = 4;

/** 12500 -> "12.5k" */
function short(n: number) {
  if (n >= 10000000) return `${+(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `${+(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${+(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function Bar({
  x,
  value,
  max,
  plot,
  width,
  fill,
  top,
  side,
  grow,
  dim,
}: {
  x: number;
  value: number;
  max: number;
  plot: number;
  width: number;
  fill: string;
  top: string;
  side: string;
  grow: number; // 0..1
  dim: boolean;
}) {
  const full = (value / max) * plot;
  const h = Math.max(full * grow, value > 0 ? 3 : 0);
  const y = plot - h;
  return (
    <g opacity={dim ? 0.35 : 1}>
      {/* Floor shadow */}
      <rect x={x + 2} y={plot} width={width + DX} height={3} rx={1.5} fill="#000" opacity={0.3} />
      <rect x={x} y={y} width={width} height={h} fill={fill} />
      <path
        fill={side}
        d={`M${x + width} ${y} L${x + width + DX} ${y - DY} L${x + width + DX} ${plot - DY} L${x + width} ${plot} Z`}
      />
      <path fill={top} d={`M${x} ${y} L${x + DX} ${y - DY} L${x + width + DX} ${y - DY} L${x + width} ${y} Z`} />
    </g>
  );
}

export function FlowChart({
  data,
  play = true,
  playKey = 0,
}: {
  data: { month: string; Income: number; Expense: number }[];
  /** false keeps the bars flat (waiting to scroll into view). */
  play?: boolean;
  /** Change this number to replay the grow animation. */
  playKey?: number;
}) {
  const [box, w] = useWidth<HTMLDivElement>();
  const rows = data.slice(-6);
  const [picked, setPicked] = useState<number | null>(null);
  const sig = rows.map((r) => `${r.month}${r.Income}${r.Expense}`).join('|');
  const grow = useTween(play, `${sig}-${playKey}`, 900);

  const max = Math.max(1, ...rows.flatMap((r) => [r.Income, r.Expense])); // top grid line = max
  const plotW = Math.max(w - LEFT, 0);
  const slot = plotW / Math.max(rows.length, 1);
  const bar = Math.min(16, (slot - DX * 2) / 3);
  const plot = H - BASE;
  const idx = picked ?? rows.length - 1;
  const sel = rows[idx];

  return (
    <Card>
      <div style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ color: look.title, fontWeight: 700 }}>Monthly Flow</div>
        <div style={{ flexDirection: 'row', gap: 12 }}>
          <Legend color="#10b981" label="Income" />
          <Legend color="#f43f5e" label="Expense" />
        </div>
      </div>
      <div ref={box}>
        {w > 0 && (
          <div>
            <svg width={w} height={H}>
              <defs>
                <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#34d399" />
                  <stop offset="1" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fb7185" />
                  <stop offset="1" stopColor="#e11d48" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75, 1].map((f) => (
                <g key={f}>
                  <line
                    x1={LEFT}
                    x2={w}
                    y1={plot - plot * f}
                    y2={plot - plot * f}
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="4 4"
                  />
                  <text x={LEFT - 6} y={plot - plot * f + 3} fontSize={9} fill={look.muted} textAnchor="end">
                    {short(max * f)}
                  </text>
                </g>
              ))}
              {rows.map((r, i) => {
                const cx = LEFT + slot * i + slot / 2;
                const dim = picked !== null && picked !== i;
                return (
                  <g key={r.month}>
                    <Bar
                      x={cx - bar - 2}
                      value={r.Income}
                      max={max}
                      plot={plot}
                      width={bar}
                      fill="url(#gi)"
                      top="#6ee7b7"
                      side="#047857"
                      grow={grow}
                      dim={dim}
                    />
                    <Bar
                      x={cx + 2}
                      value={r.Expense}
                      max={max}
                      plot={plot}
                      width={bar}
                      fill="url(#ge)"
                      top="#fda4af"
                      side="#be123c"
                      grow={grow}
                      dim={dim}
                    />
                    <text
                      x={cx}
                      y={H - 7}
                      fontSize={10}
                      fontWeight={i === idx ? 800 : 600}
                      fill={i === idx ? '#fff' : look.muted}
                      textAnchor="middle"
                    >
                      {r.month}
                    </text>
                  </g>
                );
              })}
            </svg>
            {/* Tap areas, one per month */}
            <div style={{ position: 'absolute', left: LEFT, top: 0, width: plotW, height: H, flexDirection: 'row' }}>
              {rows.map((r, i) => (
                <button
                  key={r.month}
                  aria-label={r.month}
                  style={{ flex: 1, height: H }}
                  onClick={() => setPicked(picked === i ? null : i)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {sel && (
        <div
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 12,
            padding: 12,
            borderRadius: 16,
            backgroundColor: 'rgba(255,255,255,0.07)',
          }}
        >
          <Detail label={sel.month} value="" />
          <Detail label="Income" value={rupees(sel.Income, 0)} color="#34d399" />
          <Detail label="Expense" value={rupees(sel.Expense, 0)} color="#fb7185" />
          <Detail label="Saved" value={rupees(sel.Income - sel.Expense, 0)} color="#a5b4fc" />
        </div>
      )}
    </Card>
  );
}

function Detail({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ alignItems: value ? 'flex-start' : 'center', justifyContent: 'center' }}>
      <div style={{ color: look.muted, fontSize: 11, fontWeight: 700 }}>{label}</div>
      {!!value && <div style={{ color: color ?? '#fff', fontSize: 13, fontWeight: 800, marginTop: 2 }}>{value}</div>}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <div style={{ color: look.muted, fontSize: 11, fontWeight: 700 }}>{label}</div>
    </div>
  );
}
