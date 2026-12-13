import { LinearGradient } from "expo-linear-gradient";
import { ArrowDownRight, ArrowUpRight } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Wallet3D } from "@/components/dashboard/Wallet3D";
import { useTween } from "@/lib/useTween";
import { rupees } from "@/lib/dashboard";

export function BalanceCard({
  balance,
  income,
  expense,
}: {
  balance: number;
  income: number;
  expense: number;
}) {
  // Like bank apps: amounts stay hidden until you tap the wallet, which opens.
  const [shown, setShown] = useState(false);
  // Amounts count up from 0 each time they are revealed.
  const t = useTween(shown, shown ? 1 : 0, 220);
  const show = (n: number) => (shown ? rupees(n * t) : "₹ ••••••");
  const toggle = () => {
    void Haptics.impactAsync(
      shown
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium,
    );
    setShown((v) => !v);
  };
  return (
    <LinearGradient
      colors={["#c15bff", "#8f5cf7", "#4f7df0", "#1ea5e8", "#0b86cf"]}
      locations={[0, 0.3, 0.55, 0.8, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: 32,
        paddingHorizontal: 24,
        paddingVertical: 16,
        shadowColor: "#8f5cf7",
        shadowOpacity: 0.55,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
      }}
    >
      <View className="flex-row items-center justify-between">
        <Text style={{ color: "rgba(255,255,255,0.85)", fontWeight: "600" }}>
          Total Balance
        </Text>
        {/* The wallet is the show/hide button */}
        <Pressable
          onPress={toggle}
          hitSlop={12}
          style={({ pressed }) => ({
            transform: [{ scale: pressed ? 0.9 : 1 }],
          })}
          accessibilityRole="button"
          accessibilityLabel={shown ? "Hide balance" : "Show balance"}
        >
          <Wallet3D open={shown} />
        </Pressable>
      </View>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={{
          color: "#fff",
          fontSize: 36,
          fontWeight: "800",
          marginTop: 0,
          marginBottom: 12,
        }}
      >
        {show(balance)}
      </Text>
      <View
        className="flex-row"
        style={{
          borderTopWidth: 1,
          borderTopColor: "rgba(255,255,255,0.2)",
          paddingTop: 10,
        }}
      >
        <Stat
          label="Income"
          value={show(income)}
          icon={<ArrowDownRight size={13} color="#d1fae5" />}
        />
        <Stat
          label="Expenses"
          value={show(expense)}
          icon={<ArrowUpRight size={13} color="#ffe4e6" />}
        />
      </View>
    </LinearGradient>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <View style={{ flex: 1 }}>
      <View className="flex-row items-center" style={{ gap: 4 }}>
        {icon}
        <Text
          style={{
            color: "rgba(255,255,255,0.8)",
            fontSize: 12,
            fontWeight: "600",
          }}
        >
          {label}
        </Text>
      </View>
      <Text
        numberOfLines={1}
        style={{ color: "#fff", fontSize: 17, fontWeight: "700", marginTop: 2 }}
      >
        {value}
      </Text>
    </View>
  );
}
