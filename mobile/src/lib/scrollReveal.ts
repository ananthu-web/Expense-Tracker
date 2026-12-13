import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { useAppReady } from "@/store/appReady";
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";

/** Screen space at the bottom covered by the floating tab bar. */
const TAB_BAR_SPACE = 110;

/**
 * Replays chart animations each time the tab is opened, and tells a chart
 * further down the page when it has scrolled into view.
 * Spread `scrollProps` on the ScrollView and `onTargetLayout` on the View
 * that wraps the lower chart.
 */
export function useScrollReveal(onScrollExtra?: (y: number) => void) {
  const ready = useAppReady((s) => s.splashDone);
  const [playKey, setPlayKey] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const scrollY = useRef(0);
  const viewH = useRef(0);
  const targetTop = useRef<number | null>(null);
  const targetH = useRef(0);

  const check = useCallback(() => {
    if (targetTop.current === null || viewH.current === 0) return;
    // Revealed once 60% of the chart is above the floating tab bar.
    const visibleBottom = scrollY.current + viewH.current - TAB_BAR_SPACE;
    if (visibleBottom > targetTop.current + targetH.current * 0.6) {
      setRevealed(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Wait for the splash to finish so the animation is actually seen.
      if (!ready) return;
      setPlayKey((k) => k + 1);
      check();
      return () => setRevealed(false);
    }, [check, ready]),
  );

  return {
    playKey,
    revealed: revealed && ready,
    scrollProps: {
      scrollEventThrottle: 16,
      onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollY.current = e.nativeEvent.contentOffset.y;
        onScrollExtra?.(scrollY.current);
        check();
      },
      onLayout: (e: LayoutChangeEvent) => {
        viewH.current = e.nativeEvent.layout.height;
        check();
      },
    },
    onTargetLayout: (e: LayoutChangeEvent) => {
      targetTop.current = e.nativeEvent.layout.y;
      targetH.current = e.nativeEvent.layout.height;
      check();
    },
  };
}
