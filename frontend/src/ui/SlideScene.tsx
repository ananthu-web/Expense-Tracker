'use client';

import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, type CSSProperties } from 'react';
import { SLIDE_CROPS, SLIDE_LAYERS, type LayerBox } from '../lib/slideLayers';

type SceneName = keyof typeof SLIDE_LAYERS;

const box = (b: LayerBox, size: number): CSSProperties => ({
  position: 'absolute',
  left: b.x * size,
  top: b.y * size,
  width: b.w * size,
  height: b.h * size,
  pointerEvents: 'none',
});

const WHITE: CSSProperties = { filter: 'brightness(0) invert(1)' };

function Img({ src, style }: { src: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block', ...style }} />;
}

/** 0 -> 1 -> 0 ... forever (sine in-out), after `delay` ms. */
function useLoop(duration: number, delay = 0): MotionValue<number> {
  const v = useMotionValue(0);
  useEffect(() => {
    const c = animate(v, 1, {
      duration: duration / 1000,
      delay: delay / 1000,
      ease: [0.37, 0, 0.63, 1],
      repeat: Infinity,
      repeatType: 'reverse',
    });
    return () => c.stop();
  }, [v, duration, delay]);
  return v;
}

// Where pieces burst out from when a slide opens (fractions of the full picture).
const ORIGINS = {
  wallet: { x: 0.64, y: 0.6 }, // the wallet's opening
  chart: { x: 0.5, y: 0.55 }, // the dashboard
  target: { x: 0.45, y: 0.5 }, // the bullseye
} as const;

/** 0 -> 1 spring each time the slide becomes the active one; resets to 0 when it leaves. */
function usePop(active: boolean, delay: number): MotionValue<number> {
  const v = useMotionValue(0);
  useEffect(() => {
    if (!active) {
      v.set(0);
      return;
    }
    const c = animate(v, 1, { type: 'spring', damping: 9, stiffness: 110, mass: 0.9, delay: delay / 1000 });
    return () => c.stop();
  }, [active, delay, v]);
  return v;
}

function FloatPiece({
  src,
  b,
  size,
  i,
  active,
  origin,
}: {
  src: string;
  b: LayerBox;
  size: number;
  i: number;
  active: boolean;
  origin: { x: number; y: number };
}) {
  const pop = usePop(active, 200 + i * 140);
  const dx = (origin.x - (b.x + b.w / 2)) * size;
  const dy = (origin.y - (b.y + b.h / 2)) * size;
  const p = useLoop(1800 + ((i * 487) % 1500), (i * 230) % 900);
  const dir = i % 2 === 0 ? 1 : -1;
  const amp = 8 + ((i * 5) % 9);
  const opacity = useTransform(pop, (v) => Math.min(1, v * 3));
  const transform = useTransform([pop, p], ([pv, lv]: number[]) =>
    `translate(${(1 - pv) * dx + dir * (lv - 0.5) * 6}px, ${(1 - pv) * dy - lv * amp * pv}px) rotate(${(1 - pv) * dir * -40 + dir * (lv - 0.5) * 7}deg) scale(${0.15 + 0.85 * pv})`,
  );
  return (
    <motion.div style={{ ...box(b, size), opacity, transform }}>
      <Img src={src} />
    </motion.div>
  );
}

function SparkPiece({ src, b, size, i, active }: { src: string; b: LayerBox; size: number; i: number; active: boolean }) {
  const p = useLoop(1100 + i * 500, i * 400);
  const pop = usePop(active, 200 + 12 * 140 + i * 200);
  const opacity = useTransform([pop, p], ([pv, lv]: number[]) => pv * (0.25 + lv * 0.75));
  const transform = useTransform(pop, (pv) => `scale(${0.3 + 0.7 * pv})`);
  return (
    <motion.div style={{ ...box(b, size), opacity, transform }}>
      <Img src={src} />
    </motion.div>
  );
}

function BarPiece({ src, b, size, i }: { src: string; b: LayerBox; size: number; i: number }) {
  // grows upward from its own base, one bar after another (a wave)
  const p = useLoop(1100, 700 + i * 160);
  const h = b.h * size;
  const transform = useTransform(p, (v) => {
    const sy = 1 + v * 0.09;
    return `translateY(${-((sy - 1) * h) / 2}px) scaleY(${sy})`;
  });
  return (
    <motion.div style={{ ...box(b, size), transform }}>
      <Img src={src} />
    </motion.div>
  );
}

function ShinePiece({
  src,
  b,
  size,
  i,
  mode,
}: {
  src: string;
  b: LayerBox;
  size: number;
  i: number;
  mode: 'shine' | 'pulse' | 'wave';
}) {
  // shine: a soft white glow passing over the piece; wave: Recent Activities bars glow in turn;
  // pulse: the big pie breathes (grows only, so the original never peeks out from behind it)
  const p = useLoop(
    mode === 'wave' ? 700 : mode === 'pulse' ? 1600 : 1400 + ((i * 370) % 900),
    mode === 'wave' ? 900 + i * 130 : 600 + ((i * 610) % 2200),
  );
  const glow = useTransform(p, (v) => (mode === 'pulse' ? v * 0.25 : v * 0.55));
  const grow = useTransform(p, (v) => `scale(${mode === 'pulse' ? 1 + v * 0.035 : 1})`);
  return (
    <motion.div style={{ ...box(b, size), transform: grow }}>
      {mode === 'pulse' && (
        <div style={{ position: 'absolute', width: '100%', height: '100%' }}>
          <Img src={src} />
        </div>
      )}
      <motion.div style={{ position: 'absolute', width: '100%', height: '100%', opacity: glow }}>
        <Img src={src} style={WHITE} />
      </motion.div>
    </motion.div>
  );
}

const HIT = 450; // ms after the throw starts when the dart lands
const THROW_DELAY = 900;

/** Clock for the dart: counts 0 -> HIT + 700 once each time the slide opens. */
function useArrowClock(active: boolean): MotionValue<number> {
  const t = useMotionValue(0);
  useEffect(() => {
    if (!active) {
      t.set(0);
      return;
    }
    const c = animate(t, HIT + 700, { duration: (HIT + 700) / 1000, ease: 'linear', delay: THROW_DELAY / 1000 });
    return () => c.stop();
  }, [active, t]);
  return t;
}

/** Board squeeze: first on the dart's impact, then again and again (0 = normal, 1 = squeezed). */
function useBoardPulse(active: boolean): MotionValue<number> {
  const v = useMotionValue(0);
  useEffect(() => {
    if (!active) {
      v.set(0);
      return;
    }
    let live = true;
    let ctl: { stop: () => void } | null = null;
    const wait = (ms: number) =>
      new Promise<void>((r) => {
        const id = setTimeout(r, ms);
        ctl = { stop: () => clearTimeout(id) };
      });
    (async () => {
      await wait(THROW_DELAY + HIT);
      while (live) {
        const a = animate(v, 1, { duration: 0.16, ease: 'easeOut' });
        ctl = a;
        await a;
        const b = animate(v, 0, { type: 'spring', damping: 7, stiffness: 220 });
        ctl = b;
        await b;
        await wait(1400);
      }
    })().catch(() => {});
    return () => {
      live = false;
      ctl?.stop();
    };
  }, [active, v]);
  return v;
}

/** Flies in once from far away along its own direction and hits the point (squash, quiver, ring), then stays. */
function ArrowPiece({
  src,
  b,
  tip,
  from,
  size,
  t,
}: {
  src: string;
  b: LayerBox;
  tip: { x: number; y: number };
  from: { x: number; y: number };
  size: number;
  t: MotionValue<number>;
}) {
  const far = size * 0.8;
  const state = useTransform(t, (ms) => {
    if (ms === 0) return { opacity: 0, transform: 'none' }; // not thrown yet
    let travel = 0;
    let scale = 1;
    let opacity = 1;
    let rot = 0;
    if (ms < HIT) {
      const k = ms / HIT;
      travel = 1 - k * k; // speeds up until it hits
      opacity = Math.min(1, ms / 100);
    } else if (ms < HIT + 700) {
      const k = (ms - HIT) / 700;
      rot = 3.5 * Math.sin(k * Math.PI * 7) * (1 - k); // quiver after the hit
      if (ms < HIT + 240) scale = 1 - 0.1 * Math.sin((Math.PI * (ms - HIT)) / 240); // squash on impact
    }
    return {
      opacity,
      transform: `translate(${from.x * far * travel}px, ${from.y * far * travel}px) rotate(${rot}deg) scale(${Math.max(scale, 0.001)})`,
    };
  });
  const arrowOpacity = useTransform(state, (s) => s.opacity);
  const arrowTransform = useTransform(state, (s) => s.transform);
  const R = size * 0.05;
  const ring = useTransform(t, (ms) => {
    const r = (ms - HIT) / 650;
    const on = r > 0 && r < 1;
    return { opacity: on ? 0.9 * (1 - r) : 0, transform: `scale(${on ? 0.2 + 1.8 * r : 0.2})` };
  });
  const ringOpacity = useTransform(ring, (s) => s.opacity);
  const ringTransform = useTransform(ring, (s) => s.transform);
  const tipX = (b.x + tip.x * b.w) * size;
  const tipY = (b.y + tip.y * b.h) * size;
  return (
    <>
      <motion.div
        style={{
          position: 'absolute',
          left: tipX - R,
          top: tipY - R,
          width: R * 2,
          height: R * 2,
          borderRadius: R,
          border: '3px solid #fff6b0',
          backgroundColor: 'rgba(255,255,255,0.25)',
          pointerEvents: 'none',
          opacity: ringOpacity,
          transform: ringTransform,
        }}
      />
      <motion.div
        style={{
          ...box(b, size),
          transformOrigin: `${tip.x * 100}% ${tip.y * 100}%`,
          opacity: arrowOpacity,
          transform: arrowTransform,
        }}
      >
        <Img src={src} />
      </motion.div>
    </>
  );
}

/** One onboarding illustration, cut into layers that pop out, float, glow and move. */
export function SlideScene({ name, size, active }: { name: SceneName; size: number; active: boolean }) {
  const origin = ORIGINS[name];
  const basePop = usePop(active, 0);
  const L = SLIDE_LAYERS[name];
  const crop = SLIDE_CROPS[name];
  const firstWave = L.shines?.findIndex((f) => f.mode === 'wave') ?? 0;
  const full = size / crop.s; // size of the whole picture once the margins are trimmed away
  const body = useLoop(2800);
  const dartT = useArrowClock(active && !!L.arrow);
  const squeeze = useBoardPulse(active && !!L.arrow);
  const bodyTransform = useTransform([body, basePop, squeeze], ([bv, pv, sq]: number[]) =>
    `translateY(${-bv * 6 + (1 - pv) * 24}px) scale(${(0.92 + 0.08 * pv) * (1 - 0.045 * sq)})`,
  );
  return (
    <div style={{ width: size, height: size, overflow: 'visible' }}>
      <div style={{ position: 'absolute', left: -crop.x * full, top: -crop.y * full, width: full, height: full }}>
        <motion.div style={{ width: full, height: full, transform: bodyTransform }}>
          <Img src={L.base} style={{ objectFit: 'contain' }} />
          {L.bars.map((f, i) => (
            <BarPiece key={i} src={f.src} b={f.box} size={full} i={i} />
          ))}
          {L.shines?.map((f, i) => (
            <ShinePiece key={`s${i}`} src={f.src} b={f.box} size={full} i={f.mode === 'wave' ? i - firstWave : i} mode={f.mode} />
          ))}
          {L.arrow && (
            <ArrowPiece src={L.arrow.src} b={L.arrow.box} tip={L.arrow.tip} from={L.arrow.from} size={full} t={dartT} />
          )}
        </motion.div>
        {L.floats.map((f, i) => (
          <FloatPiece key={i} src={f.src} b={f.box} size={full} i={i} active={active} origin={origin} />
        ))}
        {L.sparks.map((f, i) => (
          <SparkPiece key={i} src={f.src} b={f.box} size={full} i={i} active={active} />
        ))}
      </div>
    </div>
  );
}
