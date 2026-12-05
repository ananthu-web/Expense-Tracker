import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { look } from "@/components/dashboard/look";

/** Rounded surface used by every Dashboard section. */
export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          backgroundColor: look.solid,
          borderColor: look.cardBorder,
          borderWidth: 1,
          borderRadius: 28,
          padding: 20,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
