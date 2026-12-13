import { useEffect, useState } from "react";

export const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeOutBack = (p: number) => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
};

/**
 * Animates 0 -> 1 over `ms` every time `key` changes while `on` is true;
 * stays 0 while `on` is false. Plain JS frames, no native animation thread.
 */
export function useTween(
  on: boolean,
  key: string | number,
  ms = 800,
  ease: (p: number) => number = easeOutCubic,
) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - t0) / ms, 1);
      setT(ease(p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      setT(0); // reset when it stops or the key changes
    };
  }, [on, key, ms, ease]);
  return t;
}
