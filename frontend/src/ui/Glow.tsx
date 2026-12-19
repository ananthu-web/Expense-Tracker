'use client';

import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';

/** Purple glow that breathes behind the hero picture. */
export function Glow({ size, max = 0.22 }: { size: number; max?: number }) {
  const g = useMotionValue(0.5);
  useEffect(() => {
    const c = animate(g, 1, { duration: 2.2, ease: [0.37, 0, 0.63, 1], repeat: Infinity, repeatType: 'reverse' });
    return () => c.stop();
  }, [g]);
  const opacity = useTransform(g, (v) => 0.15 + v * max);
  const scale = useTransform(g, (v) => 0.9 + v * 0.2);
  return (
    <motion.div
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: 999,
        backgroundColor: '#7c5cff',
        opacity,
        scale,
        pointerEvents: 'none',
      }}
    />
  );
}
