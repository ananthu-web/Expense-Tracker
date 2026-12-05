import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowRight, Lock, Mail, User } from "lucide-react-native";
import { useRef, useState } from "react";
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
} from "react-native";
import Animated, {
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
import { getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const SLOW_AFTER_MS = 4000;
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shake = useSharedValue(0);
  const press = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));
  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }],
  }));

  const clearError = () => {
    if (error) setError("");
  };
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
    if (!name.trim()) return fail("Please enter your name");
    if (!EMAIL_OK.test(email.trim())) return fail("Please enter a valid email");
    if (password.length < 6)
      return fail("Password must be at least 6 characters");
    if (password !== confirm) return fail("Passwords don’t match");
    Keyboard.dismiss();
    setError("");
    setLoading(true);
    slowTimer.current = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    try {
      await useAuthStore.getState().register(name, email, password);
      router.replace("/home");
    } catch (e) {
      fail(getErrorMessage(e, "Could not create your account"));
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
            justifyContent: "center",
            paddingTop: insets.top + 72,
            paddingBottom: insets.bottom + 24,
            paddingHorizontal: 24,
          }}
        >
          <Animated.Text
            entering={FadeInUp.delay(200).duration(600).springify().damping(14)}
            className="text-center text-[30px] font-bold text-white"
          >
            Create Account
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(350).duration(600)}
            className="mb-6 mt-1 text-center text-base text-white/80"
          >
            Start tracking your spending in minutes
          </Animated.Text>

          <Animated.View
            entering={FadeInUp.delay(500).duration(600).springify().damping(15)}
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
                label="Full name"
                icon={User}
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  clearError();
                }}
                placeholder="Your name"
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
              />
              <Field
                label="Email"
                icon={Mail}
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  clearError();
                }}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoComplete="email"
                returnKeyType="next"
                inputRef={emailRef}
                onSubmitEditing={() => passRef.current?.focus()}
              />
              <Field
                label="Password"
                icon={Lock}
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  clearError();
                }}
                placeholder="At least 6 characters"
                secure
                autoComplete="new-password"
                returnKeyType="next"
                inputRef={passRef}
                onSubmitEditing={() => confirmRef.current?.focus()}
              />
              <Field
                label="Confirm password"
                icon={Lock}
                value={confirm}
                onChangeText={(t) => {
                  setConfirm(t);
                  clearError();
                }}
                placeholder="Repeat your password"
                secure
                autoComplete="new-password"
                returnKeyType="go"
                inputRef={confirmRef}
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
                          Create Account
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
            entering={FadeInUp.delay(700).duration(500)}
            className="mt-6 flex-row items-center justify-center"
          >
            <Text className="text-base text-white/75">
              Already have an account?{" "}
            </Text>
            <Pressable hitSlop={10} onPress={() => router.back()}>
              <Text className="text-base font-bold text-[#8ecbff]">
                Sign in
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
