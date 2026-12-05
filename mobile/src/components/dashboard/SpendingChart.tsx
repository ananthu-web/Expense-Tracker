import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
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

const SIZE = 140;
const STROKE = 24;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

export function SpendingChart({
  data,
  onSelect,
}: {
  data: { name: string; value: number }[];
  onSelect?: (name: string) => void;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const starts = data.reduce<number[]>(
    (acc, d, i) => [...acc, (acc[i] ?? 0) + (d.value / total) * C],
    [0],
  );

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
        <View style={{ width: SIZE, height: SIZE }}>
          <Svg width={SIZE} height={SIZE}>
            <G rotation={-90} origin={`${SIZE / 2}, ${SIZE / 2}`}>
              <Circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={R}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth={STROKE}
                fill="none"
              />
              {data.map((d, i) => {
                const len = (d.value / total) * C;
                return (
                  <Circle
                    key={d.name}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    stroke={PIE_COLORS[i % PIE_COLORS.length]}
                    strokeWidth={STROKE}
                    fill="none"
                    strokeDasharray={`${Math.max(len - 3, 0)} ${C}`}
                    strokeDashoffset={-starts[i]}
                  />
                );
              })}
            </G>
          </Svg>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: STROKE + 4,
            }}
          >
            <Text
              style={{ color: look.muted, fontSize: 10, fontWeight: "700" }}
            >
              Total spent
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
              {rupees(total, 0)}
            </Text>
          </View>
        </View>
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
