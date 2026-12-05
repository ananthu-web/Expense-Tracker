import { useState } from "react";
import { Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { look } from "@/components/dashboard/look";
import { rupees } from "@/lib/dashboard";
import { Card } from "./Card";

const H = 150;
const PAD = 14;
const BASE = 22;

/** Smooth line through the points. */
function smooth(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2;
    d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
  }
  return d;
}

/** Spending per day of one month, as a smooth area line. */
export function DailyChart({
  daily,
  days,
  label,
}: {
  daily: Record<string, number>; // "YYYY-MM-DD" -> expense
  days: number;
  label: string;
}) {
  const [w, setW] = useState(0);
  const values = Array.from({ length: days }, (_, i) => {
    const key = `${label}-${String(i + 1).padStart(2, "0")}`;
    return daily[key] ?? 0;
  });
  const max = Math.max(1, ...values);
  const total = values.reduce((s, v) => s + v, 0);
  const peakDay = values.indexOf(Math.max(...values));
  const plot = H - BASE - PAD;
  const step = w > 0 ? (w - PAD * 2) / Math.max(days - 1, 1) : 0;
  const pts = values.map((v, i) => ({
    x: PAD + i * step,
    y: PAD + plot - (v / max) * plot,
  }));
  const line = smooth(pts);
  const area = line
    ? `${line} L ${pts[pts.length - 1].x} ${PAD + plot} L ${pts[0].x} ${PAD + plot} Z`
    : "";
  const peak = pts[peakDay];

  return (
    <Card>
      <Text style={{ color: look.title, fontWeight: "700" }}>
        Daily Spending
      </Text>
      <Text style={{ color: look.muted, fontSize: 12, marginTop: 2 }}>
        {total > 0
          ? `Highest on day ${peakDay + 1}: ${rupees(values[peakDay], 0)} · Avg ${rupees(total / days, 0)}/day`
          : "No spending this month"}
      </Text>
      <View
        style={{ marginTop: 12 }}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
      >
        {w > 0 && (
          <Svg width={w} height={H}>
            <Defs>
              <LinearGradient id="da" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#f43f5e" stopOpacity="0.45" />
                <Stop offset="1" stopColor="#f43f5e" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            {[0.5, 1].map((f) => (
              <Line
                key={f}
                x1={PAD}
                x2={w - PAD}
                y1={PAD + plot - plot * f}
                y2={PAD + plot - plot * f}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="4 4"
              />
            ))}
            {area !== "" && <Path d={area} fill="url(#da)" />}
            {line !== "" && (
              <Path
                d={line}
                stroke="#fb7185"
                strokeWidth={2.5}
                fill="none"
                strokeLinecap="round"
              />
            )}
            {total > 0 && (
              <>
                <Circle
                  cx={peak.x}
                  cy={peak.y}
                  r={9}
                  fill="#fb7185"
                  opacity={0.25}
                />
                <Circle cx={peak.x} cy={peak.y} r={4.5} fill="#fff" />
              </>
            )}
            {[1, Math.ceil(days / 2), days].map((d) => (
              <SvgText
                key={d}
                x={PAD + (d - 1) * step}
                y={H - 6}
                fontSize={10}
                fill={look.muted}
                textAnchor="middle"
              >
                {d}
              </SvgText>
            ))}
          </Svg>
        )}
      </View>
    </Card>
  );
}
