import { Moon, Sun } from "lucide-react-native";
import { Pressable } from "react-native";
import { useTheme } from "@/store/theme";

export default function ThemeToggle() {
  const { isDark, colors, toggle } = useTheme();
  const Icon = isDark ? Sun : Moon;
  return (
    <Pressable
      onPress={toggle}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={
        isDark ? "Switch to light mode" : "Switch to dark mode"
      }
      className="h-8 w-8 items-center justify-center rounded-full bg-slate-100 active:opacity-60 dark:bg-white/10"
    >
      <Icon size={16} color={colors.muted} />
    </Pressable>
  );
}
