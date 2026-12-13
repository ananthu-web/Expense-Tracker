import { useFocusEffect } from "expo-router";
import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  type ReactElement,
  type ReactNode,
} from "react";
import type { LayoutChangeEvent, StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useAppReady } from "@/store/appReady";

const STEP_MS = 60; // delay between one section and the next
const DURATION_MS = 420;

/**
 * Fades a section in, `index` steps after the
 * screen is opened. Replays every time the tab is opened, and waits for the
 * splash to finish so it is actually seen.
 */
export function Reveal({
  index = 0,
  children,
  style,
  onLayout,
}: {
  index?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onLayout?: (e: LayoutChangeEvent) => void;
}) {
  const ready = useAppReady((s) => s.splashDone);
  const v = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      if (!ready) return;
      v.set(0);
      v.set(
        withDelay(
          index * STEP_MS,
          withTiming(1, {
            duration: DURATION_MS,
            easing: Easing.out(Easing.cubic),
          }),
        ),
      );
    }, [ready, index, v]),
  );

  const anim = useAnimatedStyle(() => ({ opacity: v.get() }));

  return (
    <Animated.View style={[style, anim]} onLayout={onLayout}>
      {children}
    </Animated.View>
  );
}

type WithLayout = { onLayout?: (e: LayoutChangeEvent) => void };

/**
 * Wraps each child in a Reveal, one step apart (for a screen's sections).
 * A child's onLayout moves onto its wrapper, so positions it measures stay
 * relative to the scroll content, as before.
 */
export function Stagger({
  children,
  start = 0,
}: {
  children: ReactNode;
  start?: number;
}) {
  return (
    <>
      {Children.toArray(children).map((child, i) => {
        let onLayout: WithLayout["onLayout"];
        let inner = child;
        if (isValidElement(child)) {
          const el = child as ReactElement<WithLayout>;
          onLayout = el.props.onLayout;
          if (onLayout) inner = cloneElement(el, { onLayout: undefined });
        }
        return (
          <Reveal
            key={isValidElement(child) && child.key != null ? child.key : i}
            index={start + i}
            onLayout={onLayout}
          >
            {inner}
          </Reveal>
        );
      })}
    </>
  );
}
