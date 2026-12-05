import {
  Activity,
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle,
  Tag,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpCircle,
} from "lucide-react-native";
import { Text, View } from "react-native";
import type { Insight } from "@/lib/dashboard";

const ICONS = {
  AlertTriangle,
  Award,
  CheckCircle,
  TrendingUp,
  Tag,
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle,
  Activity,
} as const;

const TONE = {
  danger: { color: "#f43f5e", bg: "#541a31" },
  success: { color: "#10b981", bg: "#0e4a3e" },
  warning: { color: "#f59e0b", bg: "#57400f" },
  info: { color: "#3b82f6", bg: "#1b3567" },
} as const;

export function InsightCard({ insight }: { insight: Insight }) {
  const tone = TONE[insight.type] ?? TONE.info;
  const Icon = ICONS[insight.icon as keyof typeof ICONS] ?? Activity;
  return (
    <View
      style={{
        width: 250,
        backgroundColor: tone.bg,
        borderRadius: 20,
        padding: 8,
        flexDirection: "row",
        gap: 10,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#fff",
        }}
      >
        <Icon size={16} color={tone.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: "#fff", fontSize: 13, fontWeight: "800" }}>
          {insight.title}
        </Text>
        <Text
          style={{
            color: "rgba(255,255,255,0.92)",
            fontSize: 12,
            lineHeight: 15,
            marginTop: 1,
          }}
        >
          {insight.message}
        </Text>
      </View>
    </View>
  );
}
