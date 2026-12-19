import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Image, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const SHOW_MS = 2000;
const FADE_MS = 400;
const LOGO_W = 130;
const LOGO_H = 124; // cropped logo is 509x485
const LIFT = 55; // group sits this far above centre so logo + text look centred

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

// The 3 chart bars above the wallet, in the 509x485 logo picture's pixels
// (they match the bars on the native launch screen).
const BARS = [
  { x0: 79.2, x1: 121.0, y0: 100.2 },
  { x0: 141.9, x1: 185.0, y0: 61.4 },
  { x0: 205.8, x1: 248.9, y0: 22.3 },
];
const BAR_BOTTOM = 148.5;
const BAR_RADIUS = 11.7;
const SCALE = LOGO_W / 509;
const BAR_STEP_MS = 220; // delay between one bar lighting up and the next
const BAR_CYCLE_MS = 3 * BAR_STEP_MS + 500;

/** One chart bar that lights up in turn, left to right, again and again. */
function Bar({ index }: { index: number }) {
  const b = BARS[index];
  const t = useSharedValue(0.7); // matches the bars on the native launch screen
  useEffect(() => {
    t.set(
      withDelay(
        index * BAR_STEP_MS,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 260, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) }),
            withTiming(0, { duration: BAR_CYCLE_MS - 680 }),
          ),
          -1,
        ),
      ),
    );
  }, [t, index]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.4 + t.get() * 0.6,
    shadowOpacity: t.get() * 0.9,
  }));
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: b.x0 * SCALE,
          top: b.y0 * SCALE,
          width: (b.x1 - b.x0) * SCALE,
          height: (BAR_BOTTOM - b.y0) * SCALE,
          borderRadius: BAR_RADIUS * SCALE,
          backgroundColor: "#ffffff",
          shadowColor: "#ffffff",
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 0 },
        },
        style,
      ]}
    />
  );
}

/** Launch splash: same indigo as the native one, logo pops in, dots load, then fades. */
export default function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const title = useSharedValue(0);
  const out = useSharedValue(1);

  useEffect(() => {
    title.set(withDelay(300, withTiming(1, { duration: 450 })));
    out.set(withDelay(SHOW_MS, withTiming(0, { duration: FADE_MS })));
    const id = setTimeout(onDone, SHOW_MS + FADE_MS);
    return () => clearTimeout(id);
  }, [title, out, onDone]);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: title.get(),
    transform: [{ translateY: (1 - title.get()) * 10 }],
  }));
  const groupStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -LIFT }],
  }));
  const rootStyle = useAnimatedStyle(() => ({ opacity: out.get() }));

  return (
    <Animated.View
      pointerEvents="auto"
      onLayout={() => void SplashScreen.hideAsync()}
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
      <Animated.View
        style={[
          {
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            alignItems: "center",
            justifyContent: "center",
          },
          groupStyle,
        ]}
      >
        <View>
          <Image
            source={require("../../assets/images/splash-icon.png")}
            style={{ width: LOGO_W, height: LOGO_H }}
            resizeMode="contain"
          />
          <Bar index={0} />
          <Bar index={1} />
          <Bar index={2} />
        </View>
        <View
          style={{
            position: "absolute",
            top: "50%",
            marginTop: LOGO_H / 2 + 16,
            alignItems: "center",
          }}
        >
          <Animated.View style={[{ alignItems: "center" }, titleStyle]}>
            <Text style={{ color: "#fff", fontSize: 26, fontWeight: "800" }}>
              ExpenseTrack
            </Text>
            <Text
              style={{
                color: "rgba(255,255,255,0.7)",
                fontSize: 14,
                marginTop: 4,
              }}
            >
              Take control of your money
            </Text>
          </Animated.View>
          <View style={{ flexDirection: "row", gap: 9, marginTop: 30 }}>
            <Dot delay={0} />
            <Dot delay={150} />
            <Dot delay={300} />
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
