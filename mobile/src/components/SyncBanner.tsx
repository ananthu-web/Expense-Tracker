import { CloudCheck } from "lucide-react-native";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOfflineStore } from "@/store/offline";

/** Small message at the top: shown after offline transactions are synced. */
export default function SyncBanner() {
  const insets = useSafeAreaInsets();
  const message = useOfflineStore((s) => s.message);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => useOfflineStore.getState().clearMessage(), 3500);
    return () => clearTimeout(t);
  }, [message]);

  if (!message) return null;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: insets.top + 8,
        left: 20,
        right: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 14,
        borderRadius: 18,
        backgroundColor: "#059669",
      }}
    >
      <CloudCheck color="#fff" size={20} />
      <Text style={{ color: "#fff", fontWeight: "700", flex: 1 }}>
        {message}
      </Text>
    </View>
  );
}
