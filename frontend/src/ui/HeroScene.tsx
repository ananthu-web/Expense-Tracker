'use client';

import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, type CSSProperties } from 'react';
import { BASE_SRC, COINS, DONUT, DOTS, FLOATERS, OBJECTS, SPARKS, type Box } from '../lib/heroLayers';

/** 0 -> 1 -> 0 ... forever (sine in-out), after `delay` ms. */
function usePulse(duration: number, delay = 0): MotionValue<number> {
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

const pos = (b: Box, W: number, H: number): CSSProperties => ({
  position: 'absolute',
  left: b.x * W,
  top: b.y * H,
  width: b.w * W,
  height: b.h * H,
});

// A white copy of a picture (keeps its shape, so it can glow over the original).
const WHITE: CSSProperties = { filter: 'brightness(0) invert(1)' };

function Img({ src, fit = 'contain', style }: { src: string; fit?: 'contain' | 'fill'; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: fit, display: 'block', ...style }} />;
}

function Floater({
  item,
  W,
  H,
  enter,
}: {
  item: (typeof FLOATERS)[number];
  W: number;
  H: number;
  enter: MotionValue<number>;
}) {
  const p = usePulse(item.dur, item.delay);
  const transform = useTransform([p, enter], ([pv, ev]: number[]) =>
    `translateY(${-pv * item.amp + (1 - ev) * 30}px) rotate(${(pv - 0.5) * item.rot}deg) scale(${0.6 + ev * 0.4})`,
  );
  return (
    <motion.div style={{ ...pos(item.box, W, H), opacity: enter, transform }}>
      <Img src={item.src} />
    </motion.div>
  );
}

function Spark({ item, W, H, index }: { item: (typeof SPARKS)[number]; W: number; H: number; index: number }) {
  const p = usePulse(900 + (index % 4) * 350, index * 260);
  const opacity = useTransform(p, (v) => 0.15 + v * 0.85);
  const transform = useTransform(p, (v) => `scale(${0.7 + v * 0.6})`);
  return (
    <motion.div style={{ ...pos(item.box, W, H), opacity, transform }}>
      <Img src={item.src} />
    </motion.div>
  );
}

function Coin({ item, W, H }: { item: (typeof COINS)[number]; W: number; H: number }) {
  const t = useMotionValue(0);
  useEffect(() => {
    const c = animate(t, 1, { duration: item.cycle / 1000, delay: item.delay / 1000, ease: 'linear', repeat: Infinity });
    return () => c.stop();
  }, [t, item]);
  // 0 -> 0.4: fall, 0.4 -> 0.55: bounce + rest, 0.8 -> 1: fade out
  const style = useTransform(t, (v) => {
    const fall = Math.min(v / 0.4, 1);
    const eased = fall * fall;
    let y = -(1 - eased) * item.drop * H;
    if (v > 0.4 && v < 0.55) y = -Math.sin(((v - 0.4) / 0.15) * Math.PI) * 0.025 * H;
    const opacity = v < 0.05 ? v / 0.05 : v > 0.8 ? Math.max(0, (1 - v) / 0.2) : 1;
    return { opacity, transform: `translateY(${y}px) rotate(${(1 - eased) * 25}deg) scale(${0.9 + eased * 0.1})` };
  });
  const opacity = useTransform(style, (s) => s.opacity);
  const transform = useTransform(style, (s) => s.transform);
  return (
    <motion.div style={{ ...pos(item.box, W, H), opacity, transform, pointerEvents: 'none' }}>
      <Img src={item.src} />
    </motion.div>
  );
}

function LiveObject({ item, W, H }: { item: (typeof OBJECTS)[number]; W: number; H: number }) {
  const p = usePulse(item.dur, item.delay);
  const h = item.box.h * H;
  const shine = useTransform(p, (v) => v * (item.shine ?? 0));
  const transform = useTransform(p, (v) => {
    const sy = 1 + v * item.grow; // bars grow upward from their base
    return `translateY(${-v * item.lift - ((sy - 1) * h) / 2}px) rotate(${(v - 0.5) * item.rot}deg) scaleY(${sy}) scale(${1 + v * item.zoom})`;
  });
  return (
    <motion.div style={{ ...pos(item.box, W, H), transform, pointerEvents: 'none' }}>
      <Img src={item.src} fit="fill" />
      {item.shine ? (
        <motion.div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: shine }}>
          <Img src={item.src} fit="fill" style={WHITE} />
        </motion.div>
      ) : null}
    </motion.div>
  );
}

function SpinningDonut({ W, H }: { W: number; H: number }) {
  const r = useMotionValue(0);
  useEffect(() => {
    const c = animate(r, 360, { duration: 7, ease: 'linear', repeat: Infinity });
    return () => c.stop();
  }, [r]);
  const transform = useTransform(r, (v) => `rotate(${v}deg)`);
  return (
    <motion.div style={{ ...pos(DONUT.box, W, H), transform, pointerEvents: 'none' }}>
      <Img src={DONUT.src} fit="fill" />
    </motion.div>
  );
}

function ChaseDot({ item, i, W, H }: { item: (typeof DOTS)[number]; i: number; W: number; H: number }) {
  const p = usePulse(600, i * 300);
  const transform = useTransform(p, (v) => `scale(${1 + v * 0.22})`);
  const glow = useTransform(p, (v) => v * 0.45);
  return (
    <motion.div style={{ ...pos(item.box, W, H), transform, pointerEvents: 'none' }}>
      <Img src={item.src} fit="fill" />
      <motion.div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: glow }}>
        <Img src={item.src} fit="fill" style={WHITE} />
      </motion.div>
    </motion.div>
  );
}

export function HeroScene({ width, height }: { width: number; height: number }) {
  const enter = useMotionValue(0);
  const body = usePulse(2800, 500);
  const bounce = useMotionValue(0);

  useEffect(() => {
    const c = animate(enter, 1, { type: 'spring', damping: 12, stiffness: 80 });
    return () => c.stop();
  }, [enter]);

  // Tap the illustration: whole scene hops
  const hop = () => {
    animate(bounce, -18, { duration: 0.14 }).then(() => animate(bounce, 0, { type: 'spring', damping: 6, stiffness: 100 }));
  };

  const bodyTransform = useTransform([enter, body, bounce], ([e, b, bo]: number[]) =>
    `translateY(${(1 - e) * 40 - b * 8 + bo}px) scale(${0.85 + e * 0.15})`,
  );

  return (
    <div style={{ width, height }} onClick={hop}>
      <motion.div style={{ width, height, opacity: enter, transform: bodyTransform }}>
        <Img src={BASE_SRC} />
        {OBJECTS.map((o, i) => (
          <LiveObject key={i} item={o} W={width} H={height} />
        ))}
        <SpinningDonut W={width} H={height} />
        {DOTS.map((d, i) => (
          <ChaseDot key={i} item={d} i={i} W={width} H={height} />
        ))}
        {COINS.map((c, i) => (
          <Coin key={i} item={c} W={width} H={height} />
        ))}
      </motion.div>
      {FLOATERS.map((f, i) => (
        <Floater key={i} item={f} W={width} H={height} enter={enter} />
      ))}
      {SPARKS.map((s, i) => (
        <Spark key={i} item={s} W={width} H={height} index={i} />
      ))}
    </div>
  );
}
