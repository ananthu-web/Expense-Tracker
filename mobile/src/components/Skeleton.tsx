import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { View, type DimensionValue, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const BASE = "rgba(255,255,255,0.07)";
const SWEEP_MS = 1300;

/** A grey placeholder shape with a soft light sweeping across it. */
export function Bone({
  w = "100%",
  h,
  r = 10,
  style,
}: {
  w?: DimensionValue;
  h: number;
  r?: number;
  style?: ViewStyle;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(
      withRepeat(
        withTiming(1, {
          duration: SWEEP_MS,
          easing: Easing.inOut(Easing.quad),
        }),
        -1,
        false,
      ),
    );
  }, [t]);
  const sweep = useAnimatedStyle(() => ({
    transform: [{ translateX: -220 + t.get() * 640 }],
  }));
  return (
    <View
      style={[
        {
          width: w,
          height: h,
          borderRadius: r,
          backgroundColor: BASE,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <Animated.View
        style={[{ position: "absolute", top: 0, bottom: 0, width: 160 }, sweep]}
      >
        <LinearGradient
          colors={["transparent", "rgba(255,255,255,0.09)", "transparent"]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ flex: 1 }}
        />
      </Animated.View>
    </View>
  );
}

/** Card frame matching the dashboard cards, for skeletons. */
function Frame({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        {
          borderRadius: 28,
          padding: 20,
          backgroundColor: "rgba(255,255,255,0.04)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.08)",
          gap: 12,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** One transaction row: icon circle, two text lines, amount. */
export function RowSkeleton() {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
      }}
    >
      <Bone w={42} h={42} r={21} />
      <View style={{ flex: 1, gap: 7 }}>
        <Bone w="55%" h={12} r={6} />
        <Bone w="35%" h={10} r={5} />
      </View>
      <Bone w={64} h={14} r={7} />
    </View>
  );
}

export function RowsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }, (_, i) => (
        <RowSkeleton key={i} />
      ))}
    </View>
  );
}

/** Home while the dashboard loads: balance card, insights, two charts. */
export function HomeSkeleton() {
  return (
    <View style={{ gap: 18 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {[86, 86, 86, 60].map((w, i) => (
          <Bone key={i} w={w} h={34} r={17} />
        ))}
      </View>
      <Bone h={170} r={32} />
      <View style={{ gap: 10 }}>
        <Bone w={130} h={14} r={7} />
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Bone w="62%" h={92} r={22} />
          <Bone w="34%" h={92} r={22} />
        </View>
      </View>
      <Frame>
        <Bone w={160} h={14} r={7} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <Bone w={130} h={100} r={50} />
          <View style={{ flex: 1, gap: 10 }}>
            {[0, 1, 2, 3].map((i) => (
              <Bone key={i} h={12} r={6} />
            ))}
          </View>
        </View>
      </Frame>
      <Frame>
        <Bone w={120} h={14} r={7} />
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-around",
            height: 150,
          }}
        >
          {[70, 110, 90, 130, 80, 100].map((h, i) => (
            <Bone key={i} w={16} h={h} r={5} />
          ))}
        </View>
      </Frame>
    </View>
  );
}

/** Analytics while it loads: totals row and chart cards. */
export function AnalyticsSkeleton() {
  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[0, 1, 2].map((i) => (
          <Bone key={i} w="31%" h={78} r={20} />
        ))}
      </View>
      <Frame>
        <Bone w={150} h={14} r={7} />
        <Bone h={160} r={16} />
      </Frame>
      <Frame>
        <Bone w={170} h={14} r={7} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <Bone w={130} h={100} r={50} />
          <View style={{ flex: 1, gap: 10 }}>
            {[0, 1, 2, 3].map((i) => (
              <Bone key={i} h={12} r={6} />
            ))}
          </View>
        </View>
      </Frame>
    </View>
  );
}
