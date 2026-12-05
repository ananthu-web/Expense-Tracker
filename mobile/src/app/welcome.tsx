import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { useEffect } from "react";
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Logo } from "@/components/Logo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeroScene } from "@/components/HeroScene";

// Welcome is always dark, like the design reference.
const BG = ["#3b3b72", "#38437a", "#2c4373", "#1f3560"] as const;
// hero.png has transparent, feathered edges, so it blends into the gradient
const HERO_RATIO = 1920 / 1600;

export default function Welcome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const heroWidth = Math.min(width * 0.92, 420);
  const heroHeight = heroWidth / HERO_RATIO;

  // Hero: springs in, then floats up/down with a slight tilt, forever
  const enter = useSharedValue(0);
  const float = useSharedValue(0);
  const press = useSharedValue(1);
  const glow = useSharedValue(0.5);

  useEffect(() => {
    enter.set(withSpring(1, { damping: 12, stiffness: 90 }));
    float.set(
      withDelay(
        600,
        withRepeat(
          withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
          -1,
          true,
        ),
      ),
    );
    glow.set(
      withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
  }, [enter, float, glow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.15 + glow.value * 0.25,
    transform: [{ scale: 0.9 + glow.value * 0.2 }],
  }));
  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }],
  }));

  const handleStart = () => {
    router.push("/onboarding");
  };

  return (
    <View className="flex-1">
      <StatusBar style="light" />
      <LinearGradient
        colors={BG}
        locations={[0, 0.35, 0.7, 1]}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />

      <View
        className="flex-1 items-center justify-between px-6"
        style={{
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
        }}
      >
        {/* Brand, top left */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(500)}
          className="absolute left-6 flex-row items-center gap-3"
          style={{ top: insets.top + 12 }}
        >
          <Logo size={38} />
          <Text className="text-lg font-extrabold text-white">
            ExpenseTrack
          </Text>
        </Animated.View>

        {/* Illustration (transparent PNG) */}
        <View className="flex-1 items-center justify-center">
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

        <View className="w-full items-center">
          <Animated.Text
            entering={FadeInUp.delay(400).duration(600).springify().damping(14)}
            className="mb-3 text-center text-[30px] font-bold leading-[38px] text-white"
          >
            Track Your Spending. Control Your Money.
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(600).duration(600)}
            className="mb-10 text-center text-base text-white/85"
          >
            Track expenses with smart insights.
          </Animated.Text>

          <Animated.View
            entering={FadeInDown.delay(850)
              .duration(600)
              .springify()
              .damping(13)}
            className="w-full"
          >
            <Animated.View style={btnStyle}>
              <Pressable
                onPress={handleStart}
                onPressIn={() => press.set(withSpring(0.96))}
                onPressOut={() =>
                  press.set(withSequence(withSpring(1.02), withSpring(1)))
                }
                className="w-full"
              >
                <LinearGradient
                  colors={["#a24cf7", "#1ea5e8"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    height: 56,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text className="text-lg font-semibold text-white">
                    Get Started
                  </Text>
                </LinearGradient>
              </Pressable>
            </Animated.View>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}
