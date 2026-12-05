import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme, useColorScheme } from "nativewind";
import { create } from "zustand";
import { darkColors, lightColors, type ThemeColors } from "@/constants/colors";

type Mode = "light" | "dark";
const KEY = "theme";

interface ThemeState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setMode: (mode: Mode) => void;
}

// NativeWind owns the current scheme (so `dark:` classes work);
// we only persist the user's explicit choice. No saved choice = follow the iPhone.
export const useThemeStore = create<ThemeState>((set) => ({
  hydrated: false,
  hydrate: async () => {
    const saved = await AsyncStorage.getItem(KEY);
    colorScheme.set(saved === "light" || saved === "dark" ? saved : "system");
    set({ hydrated: true });
  },
  setMode: (mode) => {
    colorScheme.set(mode);
    void AsyncStorage.setItem(KEY, mode);
  },
}));

export function useTheme(): {
  isDark: boolean;
  colors: ThemeColors;
  toggle: () => void;
} {
  const { colorScheme: scheme } = useColorScheme();
  const setMode = useThemeStore((s) => s.setMode);
  const isDark = scheme === "dark";
  return {
    isDark,
    colors: isDark ? darkColors : lightColors,
    toggle: () => setMode(isDark ? "light" : "dark"),
  };
}
