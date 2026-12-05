import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Image,
  PanResponder,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { Logo } from "@/components/Logo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOnboardingStore } from "@/store/onboarding";
import {
  SLIDE_CROPS,
  SLIDE_LAYERS,
  type LayerBox,
} from "@/constants/slideLayers";

type Slide = {
  id: string;
  scene: keyof typeof SLIDE_LAYERS;
  title: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    id: "track",
    scene: "wallet",
    title: "Track Expenses Easily",
    description:
      "Add and manage your daily spending with beautiful minimalist interfaces.",
  },
  {
    id: "understand",
    scene: "chart",
    title: "Understand Your Spending",
    description:
      "Interactive visual insights and reports to know exactly where your money goes.",
  },
  {
    id: "control",
    scene: "target",
    title: "Stay in Control",
    description:
      "Build better financial habits and seamlessly reach your lifestyle goals.",
  },
];

const BG_GRADIENT = ["#3b3b72", "#38437a", "#2c4373", "#1f3560"] as const;

const box = (b: LayerBox, size: number) => ({
  position: "absolute" as const,
  left: b.x * size,
  top: b.y * size,
  width: b.w * size,
  height: b.h * size,
});

function useLoop(duration: number, delay = 0): SharedValue<number> {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(
      withDelay(
        delay,
        withRepeat(
          withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
          -1,
          true,
        ),
      ),
    );
  }, [v, duration, delay]);
  return v;
}

// Where pieces burst out from when a slide opens (fractions of the full picture).
const ORIGINS = {
  wallet: { x: 0.64, y: 0.6 }, // the wallet's opening
  chart: { x: 0.5, y: 0.55 }, // the dashboard
  target: { x: 0.45, y: 0.5 }, // the bullseye
} as const;

/** 0 -> 1 spring each time the slide becomes the active one; resets to 0 when it leaves. */
function usePop(active: boolean, delay: number): SharedValue<number> {
  const v = useSharedValue(0);
  useEffect(() => {
    if (active)
      v.set(
        withDelay(
          delay,
          withSpring(1, { damping: 9, stiffness: 110, mass: 0.9 }),
        ),
      );
    else v.set(0);
  }, [active, delay, v]);
  return v;
}

function FloatPiece({
  src,
  b,
  size,
  i,
  active,
  origin,
}: {
  src: ImageSourcePropType;
  b: LayerBox;
  size: number;
  i: number;
  active: boolean;
  origin: { x: number; y: number };
}) {
  const pop = usePop(active, 200 + i * 140);
  const dx = (origin.x - (b.x + b.w / 2)) * size;
  const dy = (origin.y - (b.y + b.h / 2)) * size;
  const p = useLoop(1800 + ((i * 487) % 1500), (i * 230) % 900);
  const dir = i % 2 === 0 ? 1 : -1;
  const amp = 8 + ((i * 5) % 9);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.value * 3),
    transform: [
      { translateX: (1 - pop.value) * dx + dir * (p.value - 0.5) * 6 },
      { translateY: (1 - pop.value) * dy - p.value * amp * pop.value },
      {
        rotate: `${(1 - pop.value) * dir * -40 + dir * (p.value - 0.5) * 7}deg`,
      },
      { scale: 0.15 + 0.85 * pop.value },
    ],
  }));
  return (
    <Animated.View pointerEvents="none" style={[box(b, size), style]}>
      <Image
        source={src}
        resizeMode="stretch"
        style={{ width: "100%", height: "100%" }}
      />
    </Animated.View>
  );
}

function SparkPiece({
  src,
  b,
  size,
  i,
  active,
}: {
  src: ImageSourcePropType;
  b: LayerBox;
  size: number;
  i: number;
  active: boolean;
}) {
  const p = useLoop(1100 + i * 500, i * 400);
  const pop = usePop(active, 200 + 12 * 140 + i * 200);
  const style = useAnimatedStyle(() => ({
    opacity: pop.value * (0.25 + p.value * 0.75),
    transform: [{ scale: 0.3 + 0.7 * pop.value }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[box(b, size), style]}>
      <Image
        source={src}
        resizeMode="stretch"
        style={{ width: "100%", height: "100%" }}
      />
    </Animated.View>
  );
}

function BarPiece({
  src,
  b,
  size,
  i,
}: {
  src: ImageSourcePropType;
  b: LayerBox;
  size: number;
  i: number;
}) {
  // grows upward from its own base, one bar after another (a wave)
  const p = useLoop(1100, 700 + i * 160);
  const h = b.h * size;
  const style = useAnimatedStyle(() => {
    const sy = 1 + p.value * 0.09;
    return {
      transform: [{ translateY: -((sy - 1) * h) / 2 }, { scaleY: sy }],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[box(b, size), style]}>
      <Image
        source={src}
        resizeMode="stretch"
        style={{ width: "100%", height: "100%" }}
      />
    </Animated.View>
  );
}

function ShinePiece({
  src,
  b,
  size,
  i,
  mode,
}: {
  src: ImageSourcePropType;
  b: LayerBox;
  size: number;
  i: number;
  mode: "shine" | "pulse" | "wave";
}) {
  // shine: a soft white glow passing over the piece; wave: Recent Activities bars glow in turn;
  // pulse: the big pie breathes (grows only, so the original never peeks out from behind it)
  const p = useLoop(
    mode === "wave" ? 700 : mode === "pulse" ? 1600 : 1400 + ((i * 370) % 900),
    mode === "wave" ? 900 + i * 130 : 600 + ((i * 610) % 2200),
  );
  const glow = useAnimatedStyle(() => ({
    opacity: mode === "pulse" ? p.value * 0.25 : p.value * 0.55,
  }));
  const grow = useAnimatedStyle(() => ({
    transform: [{ scale: mode === "pulse" ? 1 + p.value * 0.035 : 1 }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[box(b, size), grow]}>
      {mode === "pulse" && (
        <Image
          source={src}
          resizeMode="stretch"
          style={{ position: "absolute", width: "100%", height: "100%" }}
        />
      )}
      <Animated.Image
        source={src}
        resizeMode="stretch"
        style={[
          {
            position: "absolute",
            width: "100%",
            height: "100%",
            tintColor: "#ffffff",
          },
          glow,
        ]}
      />
    </Animated.View>
  );
}

const HIT = 450; // ms after the throw starts when the dart lands
const THROW_DELAY = 900;

/** Clock for the dart: counts 0 -> HIT + 700 once each time the slide opens. */
function useArrowClock(active: boolean): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active)
      t.set(
        withDelay(
          THROW_DELAY,
          withTiming(HIT + 700, {
            duration: HIT + 700,
            easing: Easing.linear,
          }),
        ),
      );
    else t.set(0);
  }, [active, t]);
  return t;
}

/** Board squeeze: first on the dart's impact, then again and again (0 = normal, 1 = squeezed). */
function useBoardPulse(active: boolean): SharedValue<number> {
  const v = useSharedValue(0);
  useEffect(() => {
    if (active)
      v.set(
        withDelay(
          THROW_DELAY + HIT,
          withRepeat(
            withSequence(
              withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) }),
              withSpring(0, { damping: 7, stiffness: 220 }),
              withTiming(0, { duration: 1400 }),
            ),
            -1,
            false,
          ),
        ),
      );
    else v.set(0);
  }, [active, v]);
  return v;
}

/** Flies in once from far away along its own direction and hits the point (squash, quiver, ring), then stays. */
function ArrowPiece({
  src,
  b,
  tip,
  from,
  size,
  t,
}: {
  src: ImageSourcePropType;
  b: LayerBox;
  tip: { x: number; y: number };
  from: { x: number; y: number };
  size: number;
  t: SharedValue<number>;
}) {
  const far = size * 0.8;
  const arrowStyle = useAnimatedStyle(() => {
    const ms = t.value;
    if (ms === 0) return { opacity: 0, transform: [] }; // not thrown yet
    let travel = 0;
    let scale = 1;
    let opacity = 1;
    let rot = 0;
    if (ms < HIT) {
      const k = ms / HIT;
      travel = 1 - k * k; // speeds up until it hits
      opacity = Math.min(1, ms / 100);
    } else if (ms < HIT + 700) {
      const k = (ms - HIT) / 700;
      rot = 3.5 * Math.sin(k * Math.PI * 7) * (1 - k); // quiver after the hit
      if (ms < HIT + 240)
        scale = 1 - 0.1 * Math.sin((Math.PI * (ms - HIT)) / 240); // squash on impact
    }
    return {
      opacity,
      transform: [
        { translateX: from.x * far * travel },
        { translateY: from.y * far * travel },
        { rotate: `${rot}deg` },
        { scale: Math.max(scale, 0.001) },
      ],
    };
  });
  const R = size * 0.05;
  const ringStyle = useAnimatedStyle(() => {
    const r = (t.value - HIT) / 650;
    const on = r > 0 && r < 1;
    return {
      opacity: on ? 0.9 * (1 - r) : 0,
      transform: [{ scale: on ? 0.2 + 1.8 * r : 0.2 }],
    };
  });
  const tipX = (b.x + tip.x * b.w) * size;
  const tipY = (b.y + tip.y * b.h) * size;
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            left: tipX - R,
            top: tipY - R,
            width: R * 2,
            height: R * 2,
            borderRadius: R,
            borderWidth: 3,
            borderColor: "#fff6b0",
            backgroundColor: "rgba(255,255,255,0.25)",
          },
          ringStyle,
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          box(b, size),
          { transformOrigin: `${tip.x * 100}% ${tip.y * 100}%` },
          arrowStyle,
        ]}
      >
        <Image
          source={src}
          resizeMode="stretch"
          style={{ width: "100%", height: "100%" }}
        />
      </Animated.View>
    </>
  );
}

// Pictures that are white-on-white can't be cut out cleanly, so they sit on a card
// whose colour matches the picture's own background.
const CARDS: Partial<Record<keyof typeof SLIDE_LAYERS, string>> = {};

function Scene({
  name,
  size,
  active,
}: {
  name: keyof typeof SLIDE_LAYERS;
  size: number;
  active: boolean;
}) {
  const origin = ORIGINS[name];
  const basePop = usePop(active, 0);
  const L = SLIDE_LAYERS[name];
  const crop = SLIDE_CROPS[name];
  const firstWave = L.shines?.findIndex((f) => f.mode === "wave") ?? 0;
  const full = size / crop.s; // size of the whole picture once the margins are trimmed away
  const body = useLoop(2800);
  const dartT = useArrowClock(active && !!L.arrow);
  const squeeze = useBoardPulse(active && !!L.arrow);
  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -body.value * 6 + (1 - basePop.value) * 24 },
      { scale: (0.92 + 0.08 * basePop.value) * (1 - 0.045 * squeeze.value) },
    ],
  }));
  return (
    <View
      style={
        CARDS[name]
          ? {
              width: size,
              height: size,
              borderRadius: 30,
              overflow: "hidden",
              backgroundColor: CARDS[name],
            }
          : { width: size, height: size, overflow: "visible" }
      }
    >
      <View
        style={{
          position: "absolute",
          left: -crop.x * full,
          top: -crop.y * full,
          width: full,
          height: full,
        }}
      >
        <Animated.View style={[{ width: full, height: full }, bodyStyle]}>
          <Image
            source={L.base}
            resizeMode="contain"
            style={{ width: full, height: full }}
          />
          {L.bars.map((f, i) => (
            <BarPiece key={i} src={f.src} b={f.box} size={full} i={i} />
          ))}
          {L.shines?.map((f, i) => (
            <ShinePiece
              key={`s${i}`}
              src={f.src}
              b={f.box}
              size={full}
              i={f.mode === "wave" ? i - firstWave : i}
              mode={f.mode}
            />
          ))}
          {L.arrow && (
            <ArrowPiece
              src={L.arrow.src}
              b={L.arrow.box}
              tip={L.arrow.tip}
              from={L.arrow.from}
              size={full}
              t={dartT}
            />
          )}
        </Animated.View>
        {L.floats.map((f, i) => (
          <FloatPiece
            key={i}
            src={f.src}
            b={f.box}
            size={full}
            i={i}
            active={active}
            origin={origin}
          />
        ))}
        {L.sparks.map((f, i) => (
          <SparkPiece
            key={i}
            src={f.src}
            b={f.box}
            size={full}
            i={i}
            active={active}
          />
        ))}
      </View>
    </View>
  );
}

function SlideView({
  active,
  slide,
  index,
  scrollX,
  width,
  size,
}: {
  active: boolean;
  slide: Slide;
  index: number;
  scrollX: SharedValue<number>;
  width: number;
  size: number;
}) {
  // image slides + fades with the swipe; text slides a bit slower (parallax)
  const imageStyle = useAnimatedStyle(() => {
    const d = (scrollX.value - index * width) / width;
    return {
      opacity: interpolate(Math.abs(d), [0, 1], [1, 0.2]),
      transform: [
        { translateX: -d * width * 0.25 },
        { scale: interpolate(Math.abs(d), [0, 1], [1, 0.82]) },
      ],
    };
  });
  const textStyle = useAnimatedStyle(() => {
    const d = (scrollX.value - index * width) / width;
    return {
      opacity: interpolate(Math.abs(d), [0, 0.7], [1, 0]),
      transform: [{ translateX: -d * width * 0.1 }],
    };
  });

  const moveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: index * width - scrollX.value }],
  }));

  return (
    <Animated.View
      style={[{ position: "absolute", top: 0, left: 0, width }, moveStyle]}
      className="items-center px-8"
    >
      <Animated.View
        style={[{ width: size, height: size, marginTop: 32 }, imageStyle]}
      >
        <Scene name={slide.scene} size={size} active={active} />
      </Animated.View>
      <Animated.View style={textStyle} className="mt-4 items-center">
        <Text className="mb-3 text-center text-[28px] font-extrabold text-white">
          {slide.title}
        </Text>
        <Text className="px-2 text-center text-base leading-6 text-white/80">
          {slide.description}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

function Dot({
  index,
  scrollX,
  width,
}: {
  index: number;
  scrollX: SharedValue<number>;
  width: number;
}) {
  const style = useAnimatedStyle(() => {
    const p = scrollX.value / width;
    const near = interpolate(
      p,
      [index - 1, index, index + 1],
      [0, 1, 0],
      "clamp",
    );
    return { width: 8 + near * 24, opacity: 0.3 + near * 0.7 };
  });
  return (
    <Animated.View
      style={[
        { height: 8, borderRadius: 4, backgroundColor: "#ffffff" },
        style,
      ]}
    />
  );
}

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scrollX = useSharedValue(0); // = page * width while at rest, follows the finger while dragging
  const press = useSharedValue(1);
  const [page, setPage] = useState(0);
  const pageSv = useSharedValue(0);
  const size = Math.min(width * 0.96, height * 0.46, 430);
  const last = page === SLIDES.length - 1;
  const stageTop = insets.top + 12 + 34 + 16;
  const stageHeight = size + 150 + 32;

  const goTo = (i: number) => {
    const n = Math.max(0, Math.min(SLIDES.length - 1, i));
    pageSv.set(n);
    setPage(n);
    scrollX.set(withSpring(n * width, { damping: 20, stiffness: 160 }));
  };

  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => {
        scrollX.set(pageSv.get() * width - g.dx);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < -width * 0.2 || g.vx < -0.5) goTo(pageSv.get() + 1);
        else if (g.dx > width * 0.2 || g.vx > 0.5) goTo(pageSv.get() - 1);
        else goTo(pageSv.get());
      },
    }),
  );

  const finish = () => {
    useOnboardingStore.getState().complete();
    router.replace("/login");
  };

  const next = () => {
    if (last) return finish();
    goTo(page + 1);
  };

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }],
  }));

  return (
    <View className="flex-1">
      <StatusBar style="light" />
      <LinearGradient
        colors={BG_GRADIENT}
        locations={[0, 0.35, 0.7, 1]}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />

      {/* top bar: logo + skip */}
      <View
        className="flex-row items-center justify-between px-6"
        style={{ paddingTop: insets.top + 12 }}
      >
        <View className="flex-row items-center gap-3">
          <Logo size={34} />
          <Text className="text-lg font-extrabold text-white">
            ExpenseTrack
          </Text>
        </View>
        <Pressable onPress={finish} hitSlop={12}>
          <Text className="text-sm font-bold text-white/60">Skip</Text>
        </Pressable>
      </View>

      <View
        {...pan.panHandlers}
        style={{
          position: "absolute",
          top: stageTop,
          left: 0,
          width,
          height: stageHeight,
          overflow: "hidden",
        }}
      >
        {SLIDES.map((s, i) => (
          <SlideView
            key={s.id}
            active={page === i}
            slide={s}
            index={i}
            scrollX={scrollX}
            width={width}
            size={size}
          />
        ))}
      </View>

      <Animated.View
        entering={FadeInDown.delay(200).duration(500)}
        className="items-center gap-7 px-8"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <View className="flex-row items-center gap-2">
          {SLIDES.map((s, i) => (
            <Dot key={s.id} index={i} scrollX={scrollX} width={width} />
          ))}
        </View>

        <Animated.View style={btnStyle} className="w-full">
          <Pressable
            onPress={next}
            onPressIn={() => press.set(withSpring(0.96))}
            onPressOut={() =>
              press.set(withSequence(withSpring(1.02), withSpring(1)))
            }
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
                {last ? "Start Tracking" : "Next"}
              </Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
