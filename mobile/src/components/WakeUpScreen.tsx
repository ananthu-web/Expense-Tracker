import NetInfo from "@react-native-community/netinfo";
import { LinearGradient } from "expo-linear-gradient";
import { DatabaseZap } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, AppState, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { AUTH_BRAND } from "@/components/AuthUI";
import { API_URL } from "@/lib/api";

const FIRST_TRY_MS = 2500; // a healthy server answers well within this
const RETRY_MS = 5000;
const EXPECTED_MS = 50000; // Render cold start usually takes about this long

/** True if the backend answers /ping within `timeout` ms. */
async function ping(timeout: number) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(`${API_URL}/ping`, { signal: ctrl.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(id);
  }
}

/**
 * Full-screen "Waking up the server" overlay, like the web app's.
 * The free Render backend sleeps when idle; on app open (and when the app
 * comes back to the foreground) we ping it, and if it does not answer quickly
 * we show this until it does. Skipped when the phone is offline, since then
 * the offline banner applies instead.
 */
export default function WakeUpScreen() {
  const [waking, setWaking] = useState(false);
  const checking = useRef(false);

  const check = useCallback(async () => {
    if (checking.current) return;
    checking.current = true;
    try {
      const net = await NetInfo.fetch();
      if (!net.isConnected || net.isInternetReachable === false) return;
      if (await ping(FIRST_TRY_MS)) return;
      setWaking(true);
      // Keep trying until it answers.
      while (!(await ping(RETRY_MS))) {
        await new Promise((r) => setTimeout(r, 1000));
      }
      setWaking(false);
    } finally {
      checking.current = false;
    }
  }, []);

  useEffect(() => {
    void check();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void check();
    });
    return () => sub.remove();
  }, [check]);

  if (!waking) return null;
  return <Overlay />;
}

function Overlay() {
  // Progress bar fills to 95% over the expected wake-up time, then waits.
  const progress = useSharedValue(0);
  const pulse = useSharedValue(0);
  useEffect(() => {
    progress.set(
      withTiming(0.95, {
        duration: EXPECTED_MS,
        easing: Easing.out(Easing.quad),
      }),
    );
    pulse.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 900 }),
          withTiming(0, { duration: 900 }),
        ),
        -1,
      ),
    );
  }, [progress, pulse]);

  const bar = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));
  const icon = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.get() * 0.08 }],
  }));
  const text = useAnimatedStyle(() => ({ opacity: 0.6 + pulse.get() * 0.4 }));

  return (
    <Animated.View
      entering={FadeIn.duration(250)}
      exiting={FadeOut.duration(300)}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        elevation: 50,
        backgroundColor: "rgba(12,16,38,0.94)",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <View
        style={{
          width: "100%",
          maxWidth: 360,
          borderRadius: 32,
          padding: 28,
          backgroundColor: "#18204a",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.12)",
          alignItems: "center",
        }}
      >
        <Animated.View style={[{ marginBottom: 22 }, icon]}>
          <LinearGradient
            colors={AUTH_BRAND}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <DatabaseZap size={30} color="#fff" />
          </LinearGradient>
        </Animated.View>

        <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>
          Waking up the server…
        </Text>
        <Animated.Text
          style={[
            {
              color: "rgba(255,255,255,0.65)",
              fontSize: 14,
              fontWeight: "500",
              textAlign: "center",
              marginTop: 8,
              marginBottom: 22,
              lineHeight: 20,
            },
            text,
          ]}
        >
          To keep this app free, the server sleeps when nobody is using it.
          We&apos;re starting it back up. This usually takes about 50 seconds.
        </Animated.Text>

        <View
          style={{
            height: 8,
            width: "100%",
            borderRadius: 4,
            backgroundColor: "rgba(255,255,255,0.1)",
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          <Animated.View style={[{ height: "100%" }, bar]}>
            <LinearGradient
              colors={AUTH_BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ flex: 1, borderRadius: 4 }}
            />
          </Animated.View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <ActivityIndicator size="small" color="#a5b4fc" />
          <Text style={{ color: "#a5b4fc", fontSize: 13, fontWeight: "700" }}>
            Establishing connection…
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}
