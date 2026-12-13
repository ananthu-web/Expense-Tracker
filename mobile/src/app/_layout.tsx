import "../global.css";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import NetInfo from "@react-native-community/netinfo";
import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AnimatedSplash from "@/components/AnimatedSplash";
import { useAppReady } from "@/store/appReady";
import SyncBanner from "@/components/SyncBanner";
import WakeUpScreen from "@/components/WakeUpScreen";
import { useOfflineStore } from "@/store/offline";
import { useAuthStore } from "@/store/auth";
import { useOnboardingStore } from "@/store/onboarding";
import { useTheme, useThemeStore } from "@/store/theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isDark, colors } = useTheme();
  const themeReady = useThemeStore((s) => s.hydrated);
  const onboardingSeen = useOnboardingStore((s) => s.seen);
  const authReady = useAuthStore((s) => s.hydrated);

  // Read saved preferences from the phone once at launch
  useEffect(() => {
    void useThemeStore.getState().hydrate();
    void useOnboardingStore.getState().hydrate();
    void useAuthStore.getState().hydrate();
  }, []);

  // Send transactions saved offline: on app open, on coming back to the app,
  // and whenever the network returns
  const token = useAuthStore((s) => s.token);
  useEffect(() => {
    if (!authReady || !token) return;
    const run = () => void useOfflineStore.getState().sync();
    void useOfflineStore.getState().hydrate().then(run);
    const unNet = NetInfo.addEventListener((st) => {
      if (st.isConnected && st.isInternetReachable !== false) run();
    });
    const unApp = AppState.addEventListener("change", (s) => {
      if (s === "active") run();
    });
    return () => {
      unNet();
      unApp.remove();
    };
  }, [authReady, token]);

  const [showSplash, setShowSplash] = useState(true);
  const endSplash = useCallback(() => {
    setShowSplash(false);
    useAppReady.getState().finish();
  }, []);

  const ready = themeReady && onboardingSeen !== null && authReady;

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <SyncBanner />
      <WakeUpScreen />
      {showSplash && <AnimatedSplash onDone={endSplash} />}
    </GestureHandlerRootView>
  );
}
