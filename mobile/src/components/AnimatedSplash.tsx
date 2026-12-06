import { useEffect } from "react";
import { Image, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const SHOW_MS = 2000;
const FADE_MS = 400;
const LOGO = 130;

function Dot({ delay }: { delay: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 380, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 380, easing: Easing.in(Easing.quad) }),
          ),
          -1,
        ),
      ),
    );
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.35 + t.get() * 0.65,
    transform: [{ translateY: -t.get() * 7 }, { scale: 1 + t.get() * 0.25 }],
  }));
  return (
    <Animated.View
      style={[
        { width: 9, height: 9, borderRadius: 5, backgroundColor: "#fff" },
        style,
      ]}
    />
  );
}

/** Launch splash: same indigo as the native one, logo pops in, dots load, then fades. */
export default function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const pop = useSharedValue(0.82);
  const pulse = useSharedValue(0);
  const title = useSharedValue(0);
  const out = useSharedValue(1);

  useEffect(() => {
    pop.set(withSpring(1, { damping: 11, stiffness: 120 }));
    pulse.set(
      withDelay(
        500,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: 700, easing: Easing.inOut(Easing.sin) }),
          ),
          -1,
        ),
      ),
    );
    title.set(withDelay(350, withTiming(1, { duration: 500 })));
    out.set(withDelay(SHOW_MS, withTiming(0, { duration: FADE_MS })));
    const id = setTimeout(onDone, SHOW_MS + FADE_MS);
    return () => clearTimeout(id);
  }, [pop, pulse, title, out, onDone]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pop.get() * (1 + pulse.get() * 0.04) }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: title.get(),
    transform: [{ translateY: (1 - title.get()) * 10 }],
  }));
  const rootStyle = useAnimatedStyle(() => ({ opacity: out.get() }));

  return (
    <Animated.View
      pointerEvents="auto"
      style={[
        {
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: "#4f46e5",
          alignItems: "center",
          justifyContent: "center",
        },
        rootStyle,
      ]}
    >
      <Animated.View style={logoStyle}>
        <Image
          source={require("../../assets/images/splash-icon.png")}
          style={{ width: LOGO, height: LOGO }}
          resizeMode="contain"
        />
      </Animated.View>
      <Animated.View style={[{ marginTop: 18, alignItems: "center" }, titleStyle]}>
        <Text style={{ color: "#fff", fontSize: 26, fontWeight: "800" }}>
          ExpenseTrack
        </Text>
        <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, marginTop: 4 }}>
          Take control of your money
        </Text>
      </Animated.View>
      <View style={{ flexDirection: "row", gap: 9, marginTop: 36 }}>
        <Dot delay={0} />
        <Dot delay={150} />
        <Dot delay={300} />
      </View>
    </Animated.View>
  );
}
