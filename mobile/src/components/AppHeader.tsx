import { useRouter, useSegments } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/Logo";
import { useHeaderStore } from "@/store/header";

/** Height of the bar below the status bar. */
const BAR_HEIGHT = 56;
const StyleAbsolute = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

/** Total space the fixed header covers; screens use it as top padding. */
export function useHeaderHeight() {
  return useSafeAreaInsets().top + BAR_HEIGHT;
}

/** Spread onto a tab's ScrollView/SectionList so the header knows it scrolled. */
export function useHeaderScroll(tab: string) {
  const setScrolled = useHeaderStore((s) => s.setScrolled);
  return {
    scrollEventThrottle: 16,
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) =>
      setScrolled(tab, e.nativeEvent.contentOffset.y > 8),
  };
}

/**
 * Fixed top bar with curved bottom corners: logo and app name on the left,
 * calendar button on the right. Content scrolls underneath it.
 */
export function AppHeader() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tab = useSegments().at(-1) ?? "";
  const scrolled = useHeaderStore((s) => !!s.scrolled[tab]);
  const [fade] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(fade, {
      toValue: scrolled ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [scrolled, fade]);
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        elevation: 10,
        paddingTop: insets.top,
        height: insets.top + BAR_HEIGHT,
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Curved bar: invisible at the top, fades in once content scrolls. */}
      <Animated.View
        pointerEvents="none"
        style={{
          ...StyleAbsolute,
          opacity: fade,
          backgroundColor: "#0e1433",
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
          borderWidth: 1,
          borderTopWidth: 0,
          borderColor: "rgba(255,255,255,0.1)",
          shadowColor: "#8f5cf7",
          shadowOpacity: 0.3,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
        }}
      />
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
