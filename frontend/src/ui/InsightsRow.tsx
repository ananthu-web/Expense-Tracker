'use client';

import { useEffect, useRef } from 'react';
import type { Insight } from '../lib/types';
import { InsightCard } from './InsightCard';

const SPEED = 1; // px per tick
const TICK_MS = 30;
const RESUME_MS = 3000; // wait after the finger lifts

/** Insight cards that drift left/right on their own and pause while touched. */
export function InsightsRow({ insights }: { insights: Insight[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const dir = useRef(1);
  const touching = useRef(false);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      const el = ref.current;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      if (touching.current || max <= 0) return;
      x.current += SPEED * dir.current;
      if (x.current >= max) dir.current = -1;
      if (x.current <= 0) dir.current = 1;
      el.scrollLeft = x.current;
    }, TICK_MS);
    return () => {
      clearInterval(id);
      if (resume.current) clearTimeout(resume.current);
    };
  }, []);

  const pause = () => {
    touching.current = true;
    if (resume.current) clearTimeout(resume.current);
  };
  const later = () => {
    if (resume.current) clearTimeout(resume.current);
    resume.current = setTimeout(() => {
      touching.current = false;
    }, RESUME_MS);
  };

  return (
    <div
      ref={ref}
      className="no-scrollbar"
      onScroll={(e) => {
        x.current = e.currentTarget.scrollLeft;
      }}
      onPointerDown={pause}
      onPointerUp={later}
      onPointerLeave={later}
      onWheel={() => {
        pause();
        later();
      }}
      style={{ flexDirection: 'row', gap: 12, overflowX: 'auto', overflowY: 'hidden' }}
    >
      {insights.map((i) => (
        <InsightCard key={i.id} insight={i} />
      ))}
    </div>
  );
}
