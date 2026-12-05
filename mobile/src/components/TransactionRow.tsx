import { Pressable, Text, View } from "react-native";
import { categoryLook } from "@/components/categoryIcon";
import { look } from "@/components/dashboard/look";
import type { Txn } from "@/components/EditTransaction";
import { rupees } from "@/lib/dashboard";

/** One transaction row: plain list, thin line between rows. */
export default function TransactionRow({
  t,
  onPress,
  onLongPress,
}: {
  t: Txn;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const inc = t.type === "Income";
  const { Icon, color } = categoryLook(t.category);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingVertical: 12,
        paddingHorizontal: 4,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.1)",
      }}
    >
      <View
        style={{
          width: 46,
          height: 46,
          borderRadius: 23,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: color + "26",
        }}
      >
        <Icon size={22} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          numberOfLines={1}
          style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}
        >
          {t.category}
        </Text>
        <Text
          numberOfLines={1}
          style={{ color: look.muted, fontSize: 12, marginTop: 4 }}
        >
          {t.notes || t.type}
        </Text>
      </View>
      <Text
        style={{
          color: inc ? "#34d399" : "#fb7185",
          fontWeight: "800",
          fontSize: 17,
        }}
      >
        {inc ? "+" : "-"}
        {rupees(t.amount, 0)}
      </Text>
    </Pressable>
  );
}
