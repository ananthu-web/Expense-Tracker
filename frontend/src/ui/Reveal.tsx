'use client';

import { motion } from 'framer-motion';
import { Children, type CSSProperties, type ReactNode } from 'react';
import { useAppReady } from '../store/useAppReadyStore';

const STEP_S = 0.06; // delay between one section and the next
const DURATION_S = 0.42;

/**
 * Fades a section in, `index` steps after the screen is opened.
 * Waits for the splash to finish so it is actually seen.
 */
export function Reveal({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const ready = useAppReady((s) => s.splashDone);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: DURATION_S, delay: ready ? index * STEP_S : 0, ease: [0.33, 1, 0.68, 1] }}
      style={style}
    >
      {children}
    </motion.div>
  );
}

/** Wraps each child in a Reveal, one step apart (for a screen's sections). */
export function Stagger({ children, start = 0 }: { children: ReactNode; start?: number }) {
  return (
    <>
      {Children.toArray(children).map((child, i) => (
        <Reveal key={i} index={start + i}>
          {child}
        </Reveal>
      ))}
    </>
  );
}
