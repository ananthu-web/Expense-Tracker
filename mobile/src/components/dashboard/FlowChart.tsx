import { useEffect, useState } from "react";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { Pressable, Text, View } from "react-native";
import Svg, {
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { look } from "@/components/dashboard/look";
import { rupees } from "@/lib/dashboard";
import { Card } from "./Card";

const H = 190;
const BASE = 24; // room for month labels
const LEFT = 36; // room for the ₹ scale

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedPath = Animated.createAnimatedComponent(Path);

// Depth of the 3D bars: how far the top and side faces extend right / up.
const DX = 5;
const DY = 4;

/** 12500 -> "12.5k" */
function short(n: number) {
  if (n >= 10000000) return `${+(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `${+(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${+(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function Bar({
  x,
  value,
  max,
  plot,
  width,
  fill,
  top,
  side,
  grow,
  dim,
}: {
  x: number;
  value: number;
  max: number;
  plot: number;
  width: number;
  fill: string;
  top: string;
  side: string;
  grow: SharedValue<number>; // 0..1, runs on the UI thread
  dim: boolean;
}) {
  const full = (value / max) * plot;
  const front = useAnimatedProps(() => {
    const h = Math.max(full * grow.get(), value > 0 ? 3 : 0);
    return { y: plot - h, height: h };
  });
  const topFace = useAnimatedProps(() => {
    const y = plot - Math.max(full * grow.get(), value > 0 ? 3 : 0);
    return {
      d: `M${x} ${y} L${x + DX} ${y - DY} L${x + width + DX} ${y - DY} L${x + width} ${y} Z`,
    };
  });
  const sideFace = useAnimatedProps(() => {
    const y = plot - Math.max(full * grow.get(), value > 0 ? 3 : 0);
    return {
      d: `M${x + width} ${y} L${x + width + DX} ${y - DY} L${x + width + DX} ${plot - DY} L${x + width} ${plot} Z`,
    };
  });
  return (
    <G opacity={dim ? 0.35 : 1}>
      {/* Floor shadow */}
      <Rect
        x={x + 2}
        y={plot}
        width={width + DX}
        height={3}
        rx={1.5}
        fill="#000"
        opacity={0.3}
      />
      <AnimatedRect x={x} width={width} fill={fill} animatedProps={front} />
      <AnimatedPath fill={side} animatedProps={sideFace} />
      <AnimatedPath fill={top} animatedProps={topFace} />
    </G>
  );
}

export function FlowChart({
  data,
  play = true,
  playKey = 0,
}: {
  data: { month: string; Income: number; Expense: number }[];
  /** false keeps the bars flat (waiting to scroll into view). */
  play?: boolean;
  /** Change this number to replay the grow animation. */
  playKey?: number;
}) {
  const [w, setW] = useState(0);
  const rows = data.slice(-6);
  const [picked, setPicked] = useState<number | null>(null);
  const sig = rows.map((r) => `${r.month}${r.Income}${r.Expense}`).join("|");

  const grow = useSharedValue(0);
  useEffect(() => {
    grow.set(0);
    if (!play) return;
    grow.set(
      withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
    );
  }, [sig, grow, play, playKey]);

  const rawMax = Math.max(1, ...rows.flatMap((r) => [r.Income, r.Expense]));
  const max = rawMax; // top grid line = max
  const plotW = Math.max(w - LEFT, 0);
  const slot = plotW / Math.max(rows.length, 1);
  const bar = Math.min(16, (slot - DX * 2) / 3);
  const plot = H - BASE;
  const idx = picked ?? rows.length - 1;
  const sel = rows[idx];

  return (
    <Card>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <Text style={{ color: look.title, fontWeight: "700" }}>
          Monthly Flow
        </Text>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Legend color="#10b981" label="Income" />
          <Legend color="#f43f5e" label="Expense" />
        </View>
      </View>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {w > 0 && (
          <View>
            <Svg width={w} height={H}>
              <Defs>
                <LinearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#34d399" />
                  <Stop offset="1" stopColor="#059669" />
                </LinearGradient>
                <LinearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#fb7185" />
                  <Stop offset="1" stopColor="#e11d48" />
                </LinearGradient>
              </Defs>
              {[0.25, 0.5, 0.75, 1].map((f) => (
                <G key={f}>
                  <Line
                    x1={LEFT}
                    x2={w}
                    y1={plot - plot * f}
                    y2={plot - plot * f}
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="4 4"
                  />
                  <SvgText
                    x={LEFT - 6}
                    y={plot - plot * f + 3}
                    fontSize={9}
                    fill={look.muted}
                    textAnchor="end"
                  >
                    {short(max * f)}
                  </SvgText>
                </G>
              ))}
              {rows.map((r, i) => {
                const cx = LEFT + slot * i + slot / 2;
                const dim = picked !== null && picked !== i;
                return (
                  <G key={r.month}>
                    <Bar
                      x={cx - bar - 2}
                      value={r.Income}
                      max={max}
                      plot={plot}
                      width={bar}
                      fill="url(#gi)"
                      top="#6ee7b7"
                      side="#047857"
                      grow={grow}
                      dim={dim}
                    />
                    <Bar
                      x={cx + 2}
                      value={r.Expense}
                      max={max}
                      plot={plot}
                      width={bar}
                      fill="url(#ge)"
                      top="#fda4af"
                      side="#be123c"
                      grow={grow}
                      dim={dim}
                    />
                    <SvgText
                      x={cx}
                      y={H - 7}
                      fontSize={10}
                      fontWeight={i === idx ? "800" : "600"}
                      fill={i === idx ? "#fff" : look.muted}
                      textAnchor="middle"
                    >
                      {r.month}
                    </SvgText>
                  </G>
                );
              })}
            </Svg>
            {/* Tap areas, one per month */}
            <View
              style={{
                position: "absolute",
                left: LEFT,
                top: 0,
                width: plotW,
                height: H,
                flexDirection: "row",
              }}
            >
              {rows.map((r, i) => (
                <Pressable
                  key={r.month}
                  style={{ flex: 1 }}
                  onPress={() => setPicked(picked === i ? null : i)}
                />
              ))}
            </View>
          </View>
        )}
      </View>

      {sel && (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 12,
            padding: 12,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.07)",
          }}
        >
          <Detail label={sel.month} value="" />
          <Detail
            label="Income"
            value={rupees(sel.Income, 0)}
            color="#34d399"
          />
          <Detail
            label="Expense"
            value={rupees(sel.Expense, 0)}
            color="#fb7185"
          />
          <Detail
            label="Saved"
            value={rupees(sel.Income - sel.Expense, 0)}
            color="#a5b4fc"
          />
        </View>
      )}
    </Card>
  );
}

function Detail({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View
      style={{
        alignItems: value ? "flex-start" : "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: look.muted, fontSize: 11, fontWeight: "700" }}>
        {label}
      </Text>
      {!!value && (
        <Text
          style={{
            color: color ?? "#fff",
            fontSize: 13,
            fontWeight: "800",
            marginTop: 2,
          }}
        >
          {value}
        </Text>
      )}
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
      <View
        style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }}
      />
      <Text style={{ color: look.muted, fontSize: 11, fontWeight: "700" }}>
        {label}
      </Text>
    </View>
  );
}
