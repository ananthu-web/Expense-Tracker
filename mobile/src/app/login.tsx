import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowRight, Lock, Mail } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Logo } from "@/components/Logo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AUTH_BG as BG, AUTH_BRAND as BRAND, Field } from "@/components/AuthUI";
import { HeroScene } from "@/components/HeroScene";
import { getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const HERO_RATIO = 1920 / 1600;
const SLOW_AFTER_MS = 4000; // show the "waking up the server" note after this long

export default function Login() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const heroWidth = Math.min(width * 0.6, 260);
  const heroHeight = heroWidth / HERO_RATIO;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const glow = useSharedValue(0.5);
  const shake = useSharedValue(0);
  const press = useSharedValue(1);

  useEffect(() => {
    glow.set(
      withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
    return () => {
      if (slowTimer.current) clearTimeout(slowTimer.current);
    };
  }, [glow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.15 + glow.value * 0.22,
    transform: [{ scale: 0.9 + glow.value * 0.2 }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));
  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }],
  }));

  const fail = (message: string) => {
    setError(message);
    shake.set(
      withSequence(
        withTiming(-10, { duration: 50 }),
        withRepeat(withTiming(10, { duration: 90 }), 5, true),
        withTiming(0, { duration: 50 }),
      ),
    );
  };

  const submit = async () => {
    if (loading) return;
    if (!email.trim() || !password)
      return fail("Please enter email and password");
    Keyboard.dismiss();
    setError("");
    setLoading(true);
    slowTimer.current = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    try {
      await useAuthStore.getState().login(email, password);
      router.replace("/home");
    } catch (e) {
      fail(getErrorMessage(e, "Login failed"));
    } finally {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setSlow(false);
      setLoading(false);
    }
  };

  return (
    <View className="flex-1">
      <StatusBar style="light" />
      <LinearGradient
        colors={BG}
        locations={[0, 0.35, 0.7, 1]}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />

      {/* Brand, top left */}
      <Animated.View
        entering={FadeInDown.delay(100).duration(500)}
        className="absolute left-6 z-10 flex-row items-center gap-3"
        style={{ top: insets.top + 12 }}
      >
        <Logo size={38} />
        <Text className="text-lg font-extrabold text-white">ExpenseTrack</Text>
      </Animated.View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: insets.top + 64,
            paddingBottom: insets.bottom + 24,
            paddingHorizontal: 24,
          }}
        >
          {/* Illustration */}
          <View
            className="items-center justify-center"
            style={{ height: heroHeight + 8 }}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                {
                  position: "absolute",
                  width: heroWidth * 0.8,
                  height: heroWidth * 0.8,
                  borderRadius: 999,
                  backgroundColor: "#7c5cff",
                },
                glowStyle,
              ]}
            />
            <HeroScene width={heroWidth} height={heroHeight} />
          </View>

          <Animated.Text
            entering={FadeInUp.delay(300).duration(600).springify().damping(14)}
            className="mt-2 text-center text-[30px] font-bold text-white"
          >
            Welcome Back
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(450).duration(600)}
            className="mb-6 mt-1 text-center text-base text-white/80"
          >
            Sign in to continue to your dashboard
          </Animated.Text>

          <Animated.View
            entering={FadeInUp.delay(600).duration(600).springify().damping(15)}
          >
            <Animated.View
              style={[
                {
                  borderRadius: 28,
                  padding: 20,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.14)",
                },
                cardStyle,
              ]}
            >
              <Field
                label="Email"
                icon={Mail}
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if (error) setError("");
                }}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
              <Field
                label="Password"
                icon={Lock}
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (error) setError("");
                }}
                placeholder="••••••••"
                secure
                autoComplete="current-password"
                returnKeyType="go"
                inputRef={passwordRef}
                onSubmitEditing={submit}
              />

              {!!error && (
                <Animated.View
                  entering={FadeInDown.duration(250)}
                  className="mb-3 rounded-xl px-4 py-3"
                  style={{ backgroundColor: "rgba(255,90,100,0.18)" }}
                >
                  <Text className="text-sm font-semibold text-[#ffb3b8]">
                    {error}
                  </Text>
                </Animated.View>
              )}

              <Animated.View style={btnStyle}>
                <Pressable
                  onPress={submit}
                  disabled={loading}
                  onPressIn={() => press.set(withSpring(0.96))}
                  onPressOut={() =>
                    press.set(withSequence(withSpring(1.02), withSpring(1)))
                  }
                >
                  <LinearGradient
                    colors={BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      height: 56,
                      borderRadius: 14,
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "row",
                      gap: 8,
                      opacity: loading ? 0.85 : 1,
                    }}
                  >
                    {loading ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <>
                        <Text className="text-lg font-semibold text-white">
                          Sign In
                        </Text>
                        <ArrowRight size={20} color="#ffffff" />
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
              </Animated.View>

              {slow && (
                <Animated.Text
                  entering={FadeInDown.duration(300)}
                  className="mt-3 text-center text-sm text-white/70"
                >
                  Waking up the server, this can take up to a minute…
                </Animated.Text>
              )}
            </Animated.View>
          </Animated.View>

          <Animated.View
            entering={FadeInUp.delay(800).duration(500)}
            className="mt-6 flex-row items-center justify-center"
          >
            <Text className="text-base text-white/75">
              Don&apos;t have an account?{" "}
            </Text>
            <Pressable hitSlop={10} onPress={() => router.push("/register")}>
              <Text className="text-base font-bold text-[#8ecbff]">
                Create one free
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
