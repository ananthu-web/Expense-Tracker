import { LinearGradient } from "expo-linear-gradient";
import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react-native";
import { Text, View } from "react-native";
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
  return (
    <LinearGradient
      colors={["#c15bff", "#8f5cf7", "#4f7df0", "#1ea5e8", "#0b86cf"]}
      locations={[0, 0.3, 0.55, 0.8, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: 36,
        padding: 24,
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
        <Wallet size={20} color="rgba(255,255,255,0.85)" />
      </View>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={{
          color: "#fff",
          fontSize: 36,
          fontWeight: "800",
          marginTop: 6,
          marginBottom: 18,
        }}
      >
        {rupees(balance)}
      </Text>
      <View
        className="flex-row"
        style={{
          borderTopWidth: 1,
          borderTopColor: "rgba(255,255,255,0.2)",
          paddingTop: 14,
        }}
      >
        <Stat
          label="Income"
          value={rupees(income)}
          icon={<ArrowDownRight size={13} color="#d1fae5" />}
        />
        <Stat
          label="Expenses"
          value={rupees(expense)}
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
