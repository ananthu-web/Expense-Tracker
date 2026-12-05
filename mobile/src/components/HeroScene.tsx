import { useEffect } from "react";
import { Image, type ImageSourcePropType } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

// Positions are fractions of the full illustration (1920x1600).
type Box = { x: number; y: number; w: number; h: number };

const BASE = require("../../assets/onboarding/layers/base.png");
const FLOATERS: {
  src: ImageSourcePropType;
  box: Box;
  amp: number;
  dur: number;
  rot: number;
  delay: number;
}[] = [
  {
    src: require("../../assets/onboarding/layers/user.png"),
    box: { x: 0.70573, y: 0.07875, w: 0.08542, h: 0.10125 },
    amp: 10,
    dur: 2300,
    rot: 6,
    delay: 700,
  },
  {
    src: require("../../assets/onboarding/layers/pin.png"),
    box: { x: 0.78854, y: 0.19312, w: 0.08073, h: 0.095 },
    amp: 12,
    dur: 2700,
    rot: -6,
    delay: 850,
  },
  {
    src: require("../../assets/onboarding/layers/arrow.png"),
    box: { x: 0.17188, y: 0.08625, w: 0.23594, h: 0.16062 },
    amp: 6,
    dur: 2100,
    rot: 0,
    delay: 1000,
  },
  {
    src: require("../../assets/onboarding/layers/ring.png"),
    box: { x: 0.05729, y: 0.40375, w: 0.04583, h: 0.0325 },
    amp: 8,
    dur: 3000,
    rot: 20,
    delay: 1100,
  },
  {
    src: require("../../assets/onboarding/layers/triangle.png"),
    box: { x: 0.85208, y: 0.4175, w: 0.07552, h: 0.08937 },
    amp: 9,
    dur: 2500,
    rot: -14,
    delay: 1200,
  },
];
const SPARKS: { src: ImageSourcePropType; box: Box }[] = [
  {
    src: require("../../assets/onboarding/layers/spark0.png"),
    box: { x: 0.6724, y: 0.12375, w: 0.01146, h: 0.01375 },
  },
  {
    src: require("../../assets/onboarding/layers/spark1.png"),
    box: { x: 0.88646, y: 0.35063, w: 0.01146, h: 0.01375 },
  },
  {
    src: require("../../assets/onboarding/layers/spark2.png"),
    box: { x: 0.86458, y: 0.77687, w: 0.01146, h: 0.01312 },
  },
  {
    src: require("../../assets/onboarding/layers/spark3.png"),
    box: { x: 0.17656, y: 0.21063, w: 0.01198, h: 0.0125 },
  },
  {
    src: require("../../assets/onboarding/layers/spark4.png"),
    box: { x: 0.06875, y: 0.51687, w: 0.01094, h: 0.0125 },
  },
  {
    src: require("../../assets/onboarding/layers/spark5.png"),
    box: { x: 0.18125, y: 0.29063, w: 0.01042, h: 0.01312 },
  },
  {
    src: require("../../assets/onboarding/layers/spark6.png"),
    box: { x: 0.75365, y: 0.23688, w: 0.01042, h: 0.0125 },
  },
  {
    src: require("../../assets/onboarding/layers/spark7.png"),
    box: { x: 0.20833, y: 0.7825, w: 0.01198, h: 0.01438 },
  },
  {
    src: require("../../assets/onboarding/layers/spark8.png"),
    box: { x: 0.81771, y: 0.8025, w: 0.01094, h: 0.0125 },
  },
  {
    src: require("../../assets/onboarding/layers/spark9.png"),
    box: { x: 0.175, y: 0.76062, w: 0.01146, h: 0.0125 },
  },
];

function usePulse(duration: number, delay = 0): SharedValue<number> {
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

const pos = (b: Box, W: number, H: number) => ({
  position: "absolute" as const,
  left: b.x * W,
  top: b.y * H,
  width: b.w * W,
  height: b.h * H,
});

function Floater({
  item,
  W,
  H,
  enter,
}: {
  item: (typeof FLOATERS)[number];
  W: number;
  H: number;
  enter: SharedValue<number>;
}) {
  const p = usePulse(item.dur, item.delay);
  const style = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [
      { translateY: -p.value * item.amp + (1 - enter.value) * 30 },
      { rotate: `${(p.value - 0.5) * item.rot}deg` },
      { scale: 0.6 + enter.value * 0.4 },
    ],
  }));
  return (
    <Animated.View style={[pos(item.box, W, H), style]}>
      <Image
        source={item.src}
        style={{ width: "100%", height: "100%" }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

function Spark({
  item,
  W,
  H,
  index,
}: {
  item: (typeof SPARKS)[number];
  W: number;
  H: number;
  index: number;
}) {
  const p = usePulse(900 + (index % 4) * 350, index * 260);
  const style = useAnimatedStyle(() => ({
    opacity: 0.15 + p.value * 0.85,
    transform: [{ scale: 0.7 + p.value * 0.6 }],
  }));
  return (
    <Animated.View style={[pos(item.box, W, H), style]}>
      <Image
        source={item.src}
        style={{ width: "100%", height: "100%" }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

// The coins already in the illustration drop in again and again onto the piles.
const COINS: {
  src: ImageSourcePropType;
  box: Box;
  delay: number;
  cycle: number;
  drop: number;
}[] = [
  {
    src: require("../../assets/onboarding/layers/coinD.png"),
    box: { x: 0.6599, y: 0.23, w: 0.07344, h: 0.06563 },
    delay: 0,
    cycle: 2400,
    drop: 0.3,
  },
  {
    src: require("../../assets/onboarding/layers/coinA.png"),
    box: { x: 0.10052, y: 0.5725, w: 0.07552, h: 0.06563 },
    delay: 500,
    cycle: 2600,
    drop: 0.34,
  },
  {
    src: require("../../assets/onboarding/layers/coinC.png"),
    box: { x: 0.34219, y: 0.62187, w: 0.10469, h: 0.11937 },
    delay: 1000,
    cycle: 2500,
    drop: 0.38,
  },
  {
    src: require("../../assets/onboarding/layers/coinE.png"),
    box: { x: 0.72292, y: 0.28625, w: 0.07865, h: 0.07812 },
    delay: 1500,
    cycle: 2400,
    drop: 0.3,
  },
  {
    src: require("../../assets/onboarding/layers/coinB.png"),
    box: { x: 0.42708, y: 0.72437, w: 0.08594, h: 0.07312 },
    delay: 2000,
    cycle: 2700,
    drop: 0.36,
  },
  {
    src: require("../../assets/onboarding/layers/coinF.png"),
    box: { x: 0.66615, y: 0.36375, w: 0.08177, h: 0.06313 },
    delay: 2500,
    cycle: 2500,
    drop: 0.32,
  },
];

function Coin({
  item,
  W,
  H,
}: {
  item: (typeof COINS)[number];
  W: number;
  H: number;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    // 0 -> 0.45: fall, 0.45 -> 0.75: bounce + rest, 0.75 -> 1: fade out
    t.set(
      withDelay(
        item.delay,
        withRepeat(
          withTiming(1, { duration: item.cycle, easing: Easing.linear }),
          -1,
          false,
        ),
      ),
    );
  }, [t, item]);
  const style = useAnimatedStyle(() => {
    const v = t.value;
    const fall = Math.min(v / 0.4, 1);
    const eased = fall * fall;
    let y = -(1 - eased) * item.drop * H;
    if (v > 0.4 && v < 0.55)
      y = -Math.sin(((v - 0.4) / 0.15) * Math.PI) * 0.025 * H; // bounce
    const opacity =
      v < 0.05 ? v / 0.05 : v > 0.8 ? Math.max(0, (1 - v) / 0.2) : 1;
    return {
      opacity,
      transform: [
        { translateY: y },
        { rotate: `${(1 - eased) * 25}deg` },
        { scale: 0.9 + eased * 0.1 },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[pos(item.box, W, H), style]}>
      <Image
        source={item.src}
        style={{ width: "100%", height: "100%" }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

// Objects cut out of the base picture. They sit exactly on top of themselves,
// then lift / tilt / grow a little, so the piece looks alive without leaving a hole.
const OBJECTS: {
  src: ImageSourcePropType;
  box: Box;
  lift: number;
  dur: number;
  delay: number;
  rot: number;
  grow: number;
  zoom: number;
  shine?: number;
}[] = [
  {
    src: require("../../assets/onboarding/layers/phone.png"),
    box: { x: 0.4, y: 0.08812, w: 0.26094, h: 0.53125 },
    lift: 0,
    dur: 2400,
    delay: 0,
    rot: 0,
    grow: 0,
    zoom: 0,
    shine: 0.3,
  },
  {
    src: require("../../assets/onboarding/layers/note.png"),
    box: { x: 0.69948, y: 0.435, w: 0.17031, h: 0.24 },
    lift: 0,
    dur: 2900,
    delay: 500,
    rot: 0,
    grow: 0,
    zoom: 0,
    shine: 0.35,
  },
  {
    src: require("../../assets/onboarding/layers/card.png"),
    box: { x: 0.50313, y: 0.65375, w: 0.23646, h: 0.12812 },
    lift: 0,
    dur: 2200,
    delay: 300,
    rot: 0,
    grow: 0,
    zoom: 0,
    shine: 0.35,
  },
  {
    src: require("../../assets/onboarding/layers/bar1.png"),
    box: { x: 0.20104, y: 0.26625, w: 0.04479, h: 0.0875 },
    lift: 0,
    dur: 1800,
    delay: 0,
    rot: 0,
    grow: 0.08,
    zoom: 0,
  },
  {
    src: require("../../assets/onboarding/layers/bar2.png"),
    box: { x: 0.25312, y: 0.23125, w: 0.04896, h: 0.0975 },
    lift: 0,
    dur: 1800,
    delay: 250,
    rot: 0,
    grow: 0.09,
    zoom: 0,
  },
  {
    src: require("../../assets/onboarding/layers/bar3.png"),
    box: { x: 0.30833, y: 0.1975, w: 0.04583, h: 0.10375 },
    lift: 0,
    dur: 1800,
    delay: 500,
    rot: 0,
    grow: 0.1,
    zoom: 0,
  },
  {
    src: require("../../assets/onboarding/layers/bar4.png"),
    box: { x: 0.36354, y: 0.15375, w: 0.04531, h: 0.12875 },
    lift: 0,
    dur: 1800,
    delay: 750,
    rot: 0,
    grow: 0.12,
    zoom: 0,
  },
];

function LiveObject({
  item,
  W,
  H,
}: {
  item: (typeof OBJECTS)[number];
  W: number;
  H: number;
}) {
  const p = usePulse(item.dur, item.delay);
  const h = item.box.h * H;
  const shineStyle = useAnimatedStyle(() => ({
    opacity: p.value * (item.shine ?? 0),
  }));
  const style = useAnimatedStyle(() => {
    const sy = 1 + p.value * item.grow; // bars grow upward from their base
    return {
      transform: [
        { translateY: -p.value * item.lift - ((sy - 1) * h) / 2 },
        { rotate: `${(p.value - 0.5) * item.rot}deg` },
        { scaleY: sy },
        { scale: 1 + p.value * item.zoom },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[pos(item.box, W, H), style]}>
      <Image
        source={item.src}
        style={{ width: "100%", height: "100%" }}
        resizeMode="stretch"
      />
      {item.shine ? (
        <Animated.Image
          source={item.src}
          resizeMode="stretch"
          style={[
            {
              position: "absolute",
              width: "100%",
              height: "100%",
              tintColor: "#ffffff",
            },
            shineStyle,
          ]}
        />
      ) : null}
    </Animated.View>
  );
}

// Things happening on the phone screen: the chart spins, the dots light up in turn.
const DONUT = {
  src: require("../../assets/onboarding/layers/donut.png"),
  box: { x: 0.48646, y: 0.1825, w: 0.0974, h: 0.11688 },
};
const DOTS = [
  {
    src: require("../../assets/onboarding/layers/dot0.png"),
    box: { x: 0.42448, y: 0.4825, w: 0.03177, h: 0.03812 },
  },
  {
    src: require("../../assets/onboarding/layers/dot1.png"),
    box: { x: 0.46042, y: 0.49688, w: 0.03177, h: 0.03812 },
  },
  {
    src: require("../../assets/onboarding/layers/dot2.png"),
    box: { x: 0.49479, y: 0.5125, w: 0.03177, h: 0.03812 },
  },
  {
    src: require("../../assets/onboarding/layers/dot3.png"),
    box: { x: 0.53073, y: 0.52625, w: 0.03177, h: 0.03812 },
  },
];

function SpinningDonut({ W, H }: { W: number; H: number }) {
  const r = useSharedValue(0);
  useEffect(() => {
    r.set(
      withRepeat(
        withTiming(1, { duration: 7000, easing: Easing.linear }),
        -1,
        false,
      ),
    );
  }, [r]);
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${r.value * 360}deg` }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[pos(DONUT.box, W, H), style]}>
      <Image
        source={DONUT.src}
        style={{ width: "100%", height: "100%" }}
        resizeMode="stretch"
      />
    </Animated.View>
  );
}

function ChaseDot({
  item,
  i,
  W,
  H,
}: {
  item: (typeof DOTS)[number];
  i: number;
  W: number;
  H: number;
}) {
  const p = usePulse(600, i * 300);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + p.value * 0.22 }],
  }));
  const glow = useAnimatedStyle(() => ({ opacity: p.value * 0.45 }));
  return (
    <Animated.View pointerEvents="none" style={[pos(item.box, W, H), style]}>
      <Image
        source={item.src}
        style={{ width: "100%", height: "100%" }}
        resizeMode="stretch"
      />
      <Animated.Image
        source={item.src}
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

export function HeroScene({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  const enter = useSharedValue(0);
  const body = usePulse(2800, 500);
  const bounce = useSharedValue(0);

  useEffect(() => {
    enter.set(withSpring(1, { damping: 12, stiffness: 80 }));
  }, [enter]);

  // Tap the illustration: whole scene hops
  const hop = () =>
    bounce.set(
      withSequence(
        withTiming(-18, { duration: 140 }),
        withSpring(0, { damping: 6 }),
      ),
    );

  const bodyStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [
      { translateY: (1 - enter.value) * 40 - body.value * 8 + bounce.value },
      { scale: 0.85 + enter.value * 0.15 },
    ],
  }));

  return (
    <Animated.View style={{ width, height }} onTouchEnd={hop}>
      <Animated.View style={[{ width, height }, bodyStyle]}>
        <Image source={BASE} style={{ width, height }} resizeMode="contain" />
        {OBJECTS.map((o, i) => (
          <LiveObject key={i} item={o} W={width} H={height} />
        ))}
        <SpinningDonut W={width} H={height} />
        {DOTS.map((d, i) => (
          <ChaseDot key={i} item={d} i={i} W={width} H={height} />
        ))}
        {COINS.map((c, i) => (
          <Coin key={i} item={c} W={width} H={height} />
        ))}
      </Animated.View>
      {FLOATERS.map((f, i) => (
        <Floater key={i} item={f} W={width} H={height} enter={enter} />
      ))}
      {SPARKS.map((s, i) => (
        <Spark key={i} item={s} W={width} H={height} index={i} />
      ))}
    </Animated.View>
  );
}
