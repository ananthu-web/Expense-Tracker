import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";
import { HOME_BG } from "@/components/dashboard/look";

/** Placeholder page until the real screen is built. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <LinearGradient
      colors={HOME_BG}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ alignItems: "center" }}>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800" }}>
          {title}
        </Text>
        <Text style={{ color: "rgba(255,255,255,0.6)", marginTop: 6 }}>
          Coming soon
        </Text>
      </View>
    </LinearGradient>
  );
}
