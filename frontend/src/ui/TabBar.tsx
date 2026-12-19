'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowLeftRight, ChartColumn, House, Plus, User, type LucideIcon } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BAR_BG, BRAND_D } from '../lib/look';

const TABS: { href: string; Icon: LucideIcon; label: string }[] = [
  { href: '/', Icon: House, label: 'Home' },
  { href: '/transactions', Icon: ArrowLeftRight, label: 'Transactions' },
  { href: '/add', Icon: Plus, label: 'Add' },
  { href: '/analytics', Icon: ChartColumn, label: 'Analytics' },
  { href: '/account', Icon: User, label: 'Account' },
];

const SIDE = 16; // gap between the bar and the screen edges
const H = 64; // bar height
const R = 26; // bar corner radius
const DEPTH = 36; // how deep the notch dips
const HALF = 44; // half-width of the notch at the top
const BUBBLE = 56;
const IDLE = 'rgba(255,255,255,0.55)';

function barPath(c: number, W: number) {
  const a = Math.max(c - HALF, R + 2);
  const b = Math.min(c + HALF, W - R - 2);
  return [
    `M${R} 0 H${a}`,
    `C${a + (c - a) * 0.6} 0 ${c - (c - a) * 0.5} ${DEPTH} ${c} ${DEPTH}`,
    `C${c + (b - c) * 0.5} ${DEPTH} ${b - (b - c) * 0.6} 0 ${b} 0`,
    `H${W - R} Q${W} 0 ${W} ${R} V${H - R} Q${W} ${H} ${W - R} ${H}`,
    `H${R} Q0 ${H} 0 ${H - R} V${R} Q0 0 ${R} 0 Z`,
  ].join(' ');
}

/** Floating dark bar; the active tab rises out of a curved notch that slides. */
export function TabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const found = TABS.findIndex((t) => t.href === pathname);
  const index = found < 0 ? 0 : found;
  const tabW = W / TABS.length;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setW(el.getBoundingClientRect().width);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cx = useSpring(0, { stiffness: 200, damping: 17, mass: 0.9 });
  const placed = useRef(false);
  useEffect(() => {
    if (!W) return;
    const target = tabW * index + tabW / 2;
    if (!placed.current) {
      cx.jump(target);
      placed.current = true;
    } else cx.set(target);
  }, [W, tabW, index, cx]);

  const widthMV = useMotionValue(1);
  useEffect(() => {
    if (W) widthMV.set(W);
  }, [W, widthMV]);
  const d = useTransform([cx, widthMV], ([c, w]: number[]) => barPath(c, w));
  const bubbleX = useTransform(cx, (c) => c - BUBBLE / 2);
  const ActiveIcon = TABS[index].Icon;

  return (
    <div
      ref={box}
      style={{
        position: 'absolute',
        left: SIDE,
        right: SIDE,
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)',
        height: H,
        zIndex: 20,
      }}
    >
      {W > 0 && (
        <svg
          width={W}
          height={H}
          style={{ position: 'absolute', top: 0, left: 0, filter: 'drop-shadow(0 4px 6px rgba(143,92,247,0.3))' }}
        >
          <motion.path d={d} fill={BAR_BG} />
        </svg>
      )}

      <div style={{ flexDirection: 'row', height: H }}>
        {TABS.map((t, i) => {
          const on = i === index;
          return (
            <button
              key={t.href}
              onClick={() => router.push(t.href)}
              aria-label={t.label}
              style={{
                width: tabW || `${100 / TABS.length}%`,
                height: H,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingBottom: 9,
                gap: 3,
              }}
            >
              <div style={{ opacity: on ? 0 : 1 }}>
                <t.Icon size={22} color={IDLE} />
              </div>
              <div
                style={{
                  color: on ? '#fff' : IDLE,
                  fontSize: 10,
                  fontWeight: on ? 800 : 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {t.label}
              </div>
            </button>
          );
        })}
      </div>

      <motion.div
        style={{
          position: 'absolute',
          top: -BUBBLE / 2 + 6,
          left: 0,
          width: BUBBLE,
          height: BUBBLE,
          borderRadius: BUBBLE / 2,
          boxShadow: '0 6px 14px rgba(143,92,247,0.7)',
          pointerEvents: 'none',
          x: bubbleX,
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: BUBBLE / 2,
            alignItems: 'center',
            justifyContent: 'center',
            background: BRAND_D,
          }}
        >
          <ActiveIcon size={26} color="#fff" />
        </div>
      </motion.div>
    </div>
  );
}
