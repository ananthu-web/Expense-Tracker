import { useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { Logo } from "@/components/Logo";

/** Logo and app name on the left, calendar button on the right. */
export function AppHeader() {
  const router = useRouter();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        alignSelf: "stretch",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Logo size={30} />
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
          ExpenseTrack
        </Text>
      </View>
      <Pressable
        onPress={() => router.push("/calendar")}
        hitSlop={10}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(255,255,255,0.1)",
        }}
      >
        <CalendarDays size={20} color="#fff" />
      </Pressable>
    </View>
  );
}
