import { ChevronRight } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G } from "react-native-svg";
import { look } from "@/components/dashboard/look";
import { rupees } from "@/lib/dashboard";
import { Card } from "./Card";

export const PIE_COLORS = [
  "#6366f1",
  "#10b981",
  "#f43f5e",
  "#f59e0b",
  "#8b5cf6",
  "#0ea5e9",
];

const SIZE = 150; // ring width
const STROKE = 26;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;
const TILT = 0.58; // squash the ring vertically to look tilted back
const DEPTH = 14; // thickness of the 3D ring
const TOP_H = SIZE * TILT; // height of the top face
const SIDE_STEP = 3;

/** Darken a #rrggbb colour (f = 1 keeps it, 0 makes it black). */
function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * f);
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

const POP = 9; // how far a tapped slice moves out
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** One ring slice: sweeps in with `progress`, moves out when selected. */
function Slice({
  progress,
  selIdx,
  pop,
  index,
  start,
  len,
  color,
}: {
  progress: SharedValue<number>;
  selIdx: SharedValue<number>;
  pop: SharedValue<number>;
  index: number;
  start: number;
  len: number;
  color: string;
}) {
  const mid = ((start + len / 2) / C) * 2 * Math.PI;
  const props = useAnimatedProps(() => {
    const vis = Math.min(Math.max(progress.get() * C - start, 0), len);
    const k = selIdx.get() === index ? pop.get() : 0;
    return {
      strokeDasharray: `${Math.max(vis - 3, 0)} ${C}`,
      cx: SIZE / 2 + Math.cos(mid) * POP * k,
      cy: SIZE / 2 + Math.sin(mid) * POP * k,
    };
  });
  return (
    <AnimatedCircle
      r={R}
      stroke={color}
      strokeWidth={STROKE}
      fill="none"
      strokeDashoffset={-start}
      animatedProps={props}
    />
  );
}

export function SpendingChart({
  data,
  onSelect,
  playKey = 1,
}: {
  data: { name: string; value: number }[];
  onSelect?: (name: string) => void;
  /** Change this number to replay the sweep-in; 0 keeps the ring empty. */
  playKey?: number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const starts = data.reduce<number[]>(
    (acc, d, i) => [...acc, (acc[i] ?? 0) + (d.value / total) * C],
    [0],
  );

  const [sel, setSel] = useState(-1);
  const progress = useSharedValue(0);
  const selIdx = useSharedValue(-1);
  const pop = useSharedValue(0);

  useEffect(() => {
    progress.set(0);
    if (playKey <= 0) return;
    progress.set(
      withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) }),
    );
  }, [progress, playKey]);

  /** Tap on the ring: find which slice was hit (undo the tilt first). */
  const pick = (x: number, y: number) => {
    const dx = x - SIZE / 2;
    const dy = (y - TOP_H / 2) / TILT;
    const dist = Math.hypot(dx, dy);
    let hit = -1;
    if (dist >= R - STROKE && dist <= R + STROKE) {
      const a =
        (Math.atan2(dy, dx) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
      const pos = (a / (2 * Math.PI)) * C;
      hit = data.findIndex((_, i) => pos >= starts[i] && pos < starts[i + 1]);
    }
    const next = hit === sel ? -1 : hit;
    setSel(next);
    selIdx.set(next);
    pop.set(0);
    if (next >= 0) pop.set(withSpring(1, { damping: 9, stiffness: 160 }));
  };

  return (
    <Card>
      <Text style={{ color: look.title, fontWeight: "700", marginBottom: 14 }}>
        Spending Breakdown
      </Text>
      {onSelect && (
        <Text
          style={{
            color: look.muted,
            fontSize: 12,
            marginTop: -8,
            marginBottom: 12,
          }}
        >
          Tap a category to see its transactions
        </Text>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <Pressable
          style={{ width: SIZE, height: TOP_H + DEPTH }}
          onPress={(e) =>
            pick(e.nativeEvent.locationX, e.nativeEvent.locationY)
          }
        >
          <Svg width={SIZE} height={TOP_H + DEPTH} pointerEvents="none">
            {/* Floor shadow */}
            <Ellipse
              cx={SIZE / 2}
              cy={TOP_H / 2 + DEPTH + 3}
              rx={SIZE / 2 - 6}
              ry={TOP_H / 2 - 2}
              fill="#000"
              opacity={0.35}
            />
            {/* Stacked darker copies give the ring its thickness, then the top face */}
            {[
              ...Array.from(
                { length: Math.floor(DEPTH / SIDE_STEP) },
                (_, k) => DEPTH - k * SIDE_STEP,
              ),
              0,
            ].map((dy) => (
              <G key={dy} transform={`matrix(1 0 0 ${TILT} 0 ${dy})`}>
                <G rotation={-90} origin={`${SIZE / 2}, ${SIZE / 2}`}>
                  <Circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    stroke={dy === 0 ? "rgba(255,255,255,0.06)" : "#0a0f26"}
                    strokeWidth={STROKE}
                    fill="none"
                  />
                  {data.map((d, i) => {
                    const len = (d.value / total) * C;
                    const color = PIE_COLORS[i % PIE_COLORS.length];
                    return (
                      <Slice
                        key={d.name}
                        progress={progress}
                        selIdx={selIdx}
                        pop={pop}
                        index={i}
                        start={starts[i]}
                        len={len}
                        color={dy === 0 ? color : shade(color, 0.5)}
                      />
                    );
                  })}
                </G>
              </G>
            ))}
          </Svg>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: TOP_H,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: STROKE + 10,
            }}
          >
            <Text
              numberOfLines={1}
              style={{ color: look.muted, fontSize: 10, fontWeight: "700" }}
            >
              {sel >= 0 && data[sel] ? data[sel].name : "Total spent"}
            </Text>
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={{
                color: "#fff",
                fontSize: 16,
                fontWeight: "800",
                marginTop: 2,
              }}
            >
              {rupees(sel >= 0 && data[sel] ? data[sel].value : total, 0)}
            </Text>
          </View>
        </Pressable>

        <View style={{ flex: 1, gap: onSelect ? 6 : 9 }}>
          {data.slice(0, 6).map((d, i) => (
            <Pressable
              key={d.name}
              disabled={!onSelect}
              onPress={() => onSelect?.(d.name)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                ...(onSelect
                  ? {
                      backgroundColor: "rgba(255,255,255,0.08)",
                      borderRadius: 12,
                      paddingVertical: 7,
                      paddingLeft: 9,
                      paddingRight: 5,
                    }
                  : {}),
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 7,
                  flex: 1,
                }}
              >
                <View
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 5,
                    backgroundColor: PIE_COLORS[i % PIE_COLORS.length],
                  }}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    color: look.text,
                    fontSize: 12,
                    fontWeight: "600",
                    flexShrink: 1,
                  }}
                >
                  {d.name}
                </Text>
              </View>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 2 }}
              >
                <Text
                  style={{ color: look.title, fontSize: 12, fontWeight: "700" }}
                >
                  {rupees(d.value, 0)}
                </Text>
                {onSelect && <ChevronRight size={14} color={look.muted} />}
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </Card>
  );
}
