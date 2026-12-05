import { Image } from "react-native";

/** ExpenseTrack logo mark (transparent background). */
export function Logo({ size = 38 }: { size?: number }) {
  return (
    <Image
      source={require("../../assets/images/logo-mark.png")}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}
