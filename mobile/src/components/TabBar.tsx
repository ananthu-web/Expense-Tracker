import { LinearGradient } from "expo-linear-gradient";
import type { Tabs } from "expo-router";
import {
  ArrowLeftRight,
  ChartColumn,
  House,
  Plus,
  User,
} from "lucide-react-native";
import { useEffect, type ComponentType } from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { AUTH_BRAND } from "@/components/AuthUI";

type BarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0];
type IconType = ComponentType<{ size?: number; color?: string }>;

const META: Record<string, { Icon: IconType; label: string }> = {
  home: { Icon: House, label: "Home" },
  transactions: { Icon: ArrowLeftRight, label: "Transactions" },
  add: { Icon: Plus, label: "Add" },
  analytics: { Icon: ChartColumn, label: "Analytics" },
  account: { Icon: User, label: "Account" },
};

const SIDE = 16; // gap between the bar and the screen edges
const H = 64; // bar height
const R = 26; // bar corner radius
const DEPTH = 36; // how deep the notch dips
const HALF = 44; // half-width of the notch at the top
const BUBBLE = 56;
const BAR_BG = "#0e1433";
const IDLE = "rgba(255,255,255,0.55)";

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Floating dark bar; the active tab rises out of a curved notch that slides. */
export function TabBar({ state, navigateToTab, insets }: BarProps) {
  const { width } = useWindowDimensions();
  const W = width - SIDE * 2;
  const count = state.routes.length;
  const tabW = W / count;
  const cx = useSharedValue(tabW * state.index + tabW / 2);

  useEffect(() => {
    cx.set(
      withSpring(tabW * state.index + tabW / 2, {
        damping: 17,
        stiffness: 200,
        mass: 0.9,
      }),
    );
  }, [state.index, tabW, cx]);

  const barProps = useAnimatedProps(() => {
    const c = cx.get();
    const a = Math.max(c - HALF, R + 2);
    const b = Math.min(c + HALF, W - R - 2);
    const d = [
      `M${R} 0 H${a}`,
      `C${a + (c - a) * 0.6} 0 ${c - (c - a) * 0.5} ${DEPTH} ${c} ${DEPTH}`,
      `C${c + (b - c) * 0.5} ${DEPTH} ${b - (b - c) * 0.6} 0 ${b} 0`,
      `H${W - R} Q${W} 0 ${W} ${R} V${H - R} Q${W} ${H} ${W - R} ${H}`,
      `H${R} Q0 ${H} 0 ${H - R} V${R} Q0 0 ${R} 0 Z`,
    ].join(" ");
    return { d };
  });

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: cx.get() - BUBBLE / 2 }],
  }));

  const active = state.routes[state.index];
  const ActiveIcon = META[active?.name ?? ""]?.Icon ?? House;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: SIDE,
        right: SIDE,
        bottom: insets.bottom + 8,
        height: H,
      }}
    >
      <Svg
        width={W}
        height={H}
        style={{
          position: "absolute",
          shadowColor: "#8f5cf7",
          shadowOpacity: 0.3,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
        }}
      >
        <AnimatedPath animatedProps={barProps} fill={BAR_BG} />
      </Svg>

      <View style={{ flexDirection: "row", height: H }}>
        {state.routes.map((route, index) => {
          const meta = META[route.name];
          if (!meta) return null;
          const on = state.index === index;
          return (
            <Pressable
              key={route.key}
              onPress={() => navigateToTab(route.key)}
              accessibilityRole="button"
              accessibilityLabel={meta.label}
              style={{
                width: tabW,
                alignItems: "center",
                justifyContent: "flex-end",
                paddingBottom: 9,
                gap: 3,
              }}
            >
              <View style={{ opacity: on ? 0 : 1 }}>
                <meta.Icon size={22} color={IDLE} />
              </View>
              <Text
                numberOfLines={1}
                style={{
                  color: on ? "#fff" : IDLE,
                  fontSize: 10,
                  fontWeight: on ? "800" : "600",
                }}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: -BUBBLE / 2 + 6,
            left: 0,
            width: BUBBLE,
            height: BUBBLE,
            borderRadius: BUBBLE / 2,
            shadowColor: "#8f5cf7",
            shadowOpacity: 0.7,
            shadowRadius: 14,
            shadowOffset: { width: 0, height: 6 },
          },
          bubbleStyle,
        ]}
      >
        <LinearGradient
          colors={AUTH_BRAND}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            flex: 1,
            borderRadius: BUBBLE / 2,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActiveIcon size={26} color="#fff" />
        </LinearGradient>
      </Animated.View>
    </View>
  );
}
