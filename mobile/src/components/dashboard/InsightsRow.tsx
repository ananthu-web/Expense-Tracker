import { useEffect, useRef } from "react";
import { ScrollView } from "react-native";
import type { Insight } from "@/lib/dashboard";
import { InsightCard } from "./InsightCard";

const SPEED = 1; // px per tick
const TICK_MS = 30;
const RESUME_MS = 3000; // wait after the finger lifts

/** Insight cards that drift left/right on their own and pause while touched. */
export function InsightsRow({ insights }: { insights: Insight[] }) {
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const x = useRef(0);
  const dir = useRef(1);
  const widths = useRef({ content: 0, view: 0 });
  const touching = useRef(false);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      const max = widths.current.content - widths.current.view;
      if (touching.current || max <= 0) return;
      x.current += SPEED * dir.current;
      if (x.current >= max) dir.current = -1;
      if (x.current <= 0) dir.current = 1;
      ref.current?.scrollTo({ x: x.current, animated: false });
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
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 12 }}
      scrollEventThrottle={16}
      onScroll={(e) => {
        x.current = e.nativeEvent.contentOffset.x;
      }}
      onLayout={(e) => {
        widths.current.view = e.nativeEvent.layout.width;
      }}
      onContentSizeChange={(w) => {
        widths.current.content = w;
      }}
      onTouchStart={pause}
      onTouchEnd={later}
      onScrollBeginDrag={pause}
      onScrollEndDrag={later}
    >
      {insights.map((i) => (
        <InsightCard key={i.id} insight={i} />
      ))}
    </ScrollView>
  );
}
