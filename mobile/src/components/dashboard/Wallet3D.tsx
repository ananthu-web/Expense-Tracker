import { useEffect, type ReactNode } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient as SvgGradient,
  RadialGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 56; // wallet footprint
const REST = 0.2;
// "Ready to burst" tease while closed: every TEASE_MS the wallet strains for
// the last STRAIN_MS of the cycle (shivers and puffs up; the lid stays shut).
const TEASE_MS = 2200;
const STRAIN_MS = 450; // how far the money sits out of the open wallet (0..1)
const HEAD = 16; // headroom above the wallet (in 64-unit drawing space)
const K = SIZE / 64; // drawing units -> points
const POCKET_Y = 31; // drawing y of the pocket's edge; money is clipped below it
const CLIP_PAD = 8; // points of room either side for money drifting sideways
// Lid hinge (drawing y = 17) relative to the view's centre, for rotating about it.
const PIVOT = 17 * K - SIZE / 2;

const fill = { position: "absolute", top: -HEAD * K, left: 0 } as const;
const VIEWBOX = `0 ${-HEAD} 64 ${64 + HEAD}`;
const H = (64 + HEAD) * K;

type Box = { x: number; y: number; w: number; h: number };

/**
 * One item (note, card or coin) in its own layer, so it can move with native
 * transforms: rises by `rise` and drifts by `dx` (drawing units) as `v` goes
 * 0 -> 1. `spin` flips it around its vertical axis (for coins).
 */
function Rise({
  v,
  box,
  rise,
  dx = 0,
  spin = false,
  children,
}: {
  v: SharedValue<number>;
  box: Box;
  rise: number;
  dx?: number;
  spin?: boolean;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const k = v.get();
    return {
      transform: [
        { translateX: dx * k * K },
        { translateY: -rise * k * K },
        {
          scaleX: spin ? Math.max(Math.abs(Math.cos(k * Math.PI * 3)), 0.1) : 1,
        },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: box.x * K + CLIP_PAD,
          top: (box.y + HEAD) * K,
          width: box.w * K,
          height: box.h * K,
        },
        style,
      ]}
    >
      <Svg
        width={box.w * K}
        height={box.h * K}
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      >
        {children}
      </Svg>
    </Animated.View>
  );
}

/** A rupee note: frame, watermark, security thread, ₹ and denomination. */
function Note({
  id,
  x,
  y,
  rot,
  value,
  c1,
  c2,
  ink,
}: {
  id: string;
  x: number;
  y: number;
  rot: number;
  value: string;
  c1: string;
  c2: string;
  ink: string;
}) {
  return (
    <>
      <Defs>
        <SvgGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={c1} />
          <Stop offset="1" stopColor={c2} />
        </SvgGradient>
      </Defs>
      <G transform={`rotate(${rot} ${x + 19} ${y + 9})`}>
        <Rect
          x={x}
          y={y}
          width={38}
          height={18}
          rx={1.2}
          fill={`url(#${id})`}
        />
        <Rect
          x={x + 1.2}
          y={y + 1.2}
          width={35.6}
          height={15.6}
          rx={0.8}
          fill="none"
          stroke={ink}
          strokeOpacity={0.35}
          strokeWidth={0.4}
        />
        <Ellipse
          cx={x + 8}
          cy={y + 9}
          rx={4.2}
          ry={5.5}
          fill="#fff"
          opacity={0.35}
        />
        <Rect
          x={x + 15}
          y={y}
          width={0.9}
          height={18}
          fill="#e2e8f0"
          opacity={0.9}
        />
        <SvgText
          x={x + 25}
          y={y + 12.5}
          fontSize={8}
          fontWeight="bold"
          fill={ink}
          textAnchor="middle"
        >
          ₹
        </SvgText>
        <SvgText
          x={x + 36}
          y={y + 5.5}
          fontSize={4.2}
          fontWeight="bold"
          fill={ink}
          textAnchor="end"
        >
          {value}
        </SvgText>
        <SvgText x={x + 3.2} y={y + 16} fontSize={3} fill={ink} opacity={0.7}>
          {value}
        </SvgText>
        <Rect
          x={x + 30}
          y={y + 14.4}
          width={6}
          height={0.6}
          fill={ink}
          opacity={0.3}
        />
        <Rect
          x={x + 30}
          y={y + 15.6}
          width={4}
          height={0.6}
          fill={ink}
          opacity={0.3}
        />
      </G>
    </>
  );
}

/** A bank card: dark face, gold chip, contactless waves, masked number. */
function BankCard() {
  return (
    <>
      <Defs>
        <SvgGradient id="cardFace" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#1e3a8a" />
          <Stop offset="1" stopColor="#0f172a" />
        </SvgGradient>
        <SvgGradient id="cardChip" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#fde68a" />
          <Stop offset="1" stopColor="#d97706" />
        </SvgGradient>
      </Defs>
      <G transform="rotate(-16 21 36.5)">
        <Rect
          x={8}
          y={28}
          width={26}
          height={17}
          rx={2.5}
          fill="url(#cardFace)"
        />
        <Path d="M8 39 L34 30.5 L34 33.5 L8 42 Z" fill="#fff" opacity={0.1} />
        <Rect
          x={11}
          y={32}
          width={5.5}
          height={4.2}
          rx={0.8}
          fill="url(#cardChip)"
        />
        <Rect
          x={13.6}
          y={32}
          width={0.3}
          height={4.2}
          fill="#92400e"
          opacity={0.6}
        />
        <Rect
          x={11}
          y={34}
          width={5.5}
          height={0.3}
          fill="#92400e"
          opacity={0.6}
        />
        <Path
          d="M19 32.6 q1.2 1.5 0 3 M20.5 31.8 q1.8 2.3 0 4.6"
          stroke="#fff"
          strokeWidth={0.5}
          fill="none"
          opacity={0.8}
        />
        <SvgText x={11} y={41.5} fontSize={2.4} fill="#fff" opacity={0.85}>
          •••• •••• 4821
        </SvgText>
      </G>
    </>
  );
}

/** A rupee coin: rim, face, inner ring and an embossed ₹. */
function RupeeCoin({
  id,
  cx,
  cy,
  r,
  face1,
  face2,
  rim,
}: {
  id: string;
  cx: number;
  cy: number;
  r: number;
  face1: string;
  face2: string;
  rim: string;
}) {
  return (
    <>
      <Defs>
        <SvgGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={face1} />
          <Stop offset="1" stopColor={face2} />
        </SvgGradient>
      </Defs>
      <Circle cx={cx} cy={cy} r={r} fill={rim} />
      <Circle cx={cx} cy={cy} r={r - 0.7} fill={`url(#${id})`} />
      <Circle
        cx={cx}
        cy={cy}
        r={r - 1.7}
        fill="none"
        stroke={rim}
        strokeOpacity={0.6}
        strokeWidth={0.4}
      />
      <SvgText
        x={cx}
        y={cy + r * 0.42}
        fontSize={r * 1.15}
        fontWeight="bold"
        fill={rim}
        textAnchor="middle"
      >
        ₹
      </SvgText>
      <Ellipse
        cx={cx - r * 0.35}
        cy={cy - r * 0.45}
        rx={r * 0.35}
        ry={r * 0.18}
        fill="#fff"
        opacity={0.5}
      />
    </>
  );
}

const coinBox = (cx: number, cy: number, r: number): Box => ({
  x: cx - r - 1.5,
  y: cy - r - 1.5,
  w: 2 * r + 3,
  h: 2 * r + 3,
});

/**
 * 3D wallet. Closed: flap down, clasp shut. Open (`open` = true): the lid
 * swings up and back, then cash, a card and coins rise out of the wallet.
 */
export function Wallet3D({ open }: { open: boolean }) {
  const squash = useSharedValue(0); // 0 normal .. 1 squashed down
  const lid = useSharedValue(0); // 0 closed .. 1 open (springs past 1)
  const glow = useSharedValue(0);
  // Each item has its own value so they come out one after another.
  const card = useSharedValue(0);
  const note2 = useSharedValue(0);
  const note1 = useSharedValue(0);
  const coinA = useSharedValue(0);
  const coinB = useSharedValue(0);
  const items = [card, note2, note1, coinA, coinB];
  const tease = useSharedValue(0); // 0 -> 1 over each tease cycle

  useEffect(() => {
    const pop = { damping: 8, stiffness: 170 };
    // Closed: start straining (after the close animation). Open: stay calm.
    cancelAnimation(tease);
    tease.set(0);
    if (!open) {
      tease.set(
        withDelay(
          700,
          withRepeat(
            withTiming(1, { duration: TEASE_MS, easing: Easing.linear }),
            -1,
            false,
          ),
        ),
      );
    }
    if (open) {
      // 1. Anticipation: squash down, then spring back up as the lid pops.
      squash.set(
        withSequence(
          withTiming(1, { duration: 110, easing: Easing.out(Easing.quad) }),
          withSpring(0, { damping: 6, stiffness: 260 }),
        ),
      );
      // 2. Springy lid: overshoots and settles.
      lid.set(withDelay(110, withSpring(1, { damping: 7, stiffness: 140 })));
      // 5. Glow flash behind the wallet.
      glow.set(
        withDelay(
          150,
          withSequence(
            withTiming(1, { duration: 160 }),
            withTiming(0, { duration: 550 }),
          ),
        ),
      );
      // 3. Staggered: card, notes, then coins jump up, fall back in with a
      // small bounce, and rest peeking out of the open wallet (value REST).
      items.forEach((v, i) =>
        v.set(
          withDelay(
            200 + i * 65,
            withSequence(
              withTiming(1, { duration: 280, easing: Easing.out(Easing.quad) }),
              withSpring(REST, pop),
            ),
          ),
        ),
      );
    } else {
      // 6. Money is already back inside; make sure it is, then the lid snaps
      // shut with a bump.
      items.forEach((v) => v.set(withTiming(0, { duration: 120 })));
      lid.set(
        withDelay(
          60,
          withTiming(0, { duration: 220, easing: Easing.in(Easing.cubic) }),
        ),
      );
      squash.set(
        withDelay(
          280,
          withSequence(
            withTiming(0.6, { duration: 70 }),
            withSpring(0, { damping: 7, stiffness: 300 }),
          ),
        ),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /** 0 most of the cycle; 0 -> 1 -> 0 during the strain window. */
  const strainOf = (t: number) => {
    "worklet";
    const u = (t * TEASE_MS - (TEASE_MS - STRAIN_MS)) / STRAIN_MS;
    return u <= 0 || u >= 1 ? { u: 0, b: 0 } : { u, b: Math.sin(u * Math.PI) };
  };
  const float = useAnimatedStyle(() => {
    const { u, b } = strainOf(tease.get());
    const shake = b > 0 ? Math.sin(u * Math.PI * 7) * 5 * (1 - u) : 0;
    return {
      transform: [
        { perspective: 400 },
        { translateY: squash.get() * 3 - b * 2 },
        { rotateZ: `${shake}deg` },
        { scaleX: 1 + squash.get() * 0.07 + b * 0.06 },
        { scaleY: 1 - squash.get() * 0.12 + b * 0.08 },
      ],
    };
  });
  const lidStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 450 },
      { translateY: PIVOT },
      { rotateX: `${-lid.get() * 118}deg` },
      { translateY: -PIVOT },
    ],
  }));
  const underside = useAnimatedProps(() => ({
    opacity: Math.min(Math.max((lid.get() - 0.55) * 2.5, 0), 1),
  }));
  const glowProps = useAnimatedProps(() => ({
    r: 16 + glow.get() * 18,
    opacity: glow.get() * 0.9,
  }));
  return (
    <Animated.View style={[{ width: SIZE, height: SIZE }, float]}>
      <View style={{ width: SIZE, height: SIZE }} pointerEvents="none">
        {/* Back: shadow, thickness, dark inside, lid underside, rising items */}
        <Svg
          width={SIZE}
          height={H}
          viewBox={VIEWBOX}
          style={[fill, { zIndex: 0 }]}
        >
          <Defs>
            <RadialGradient id="wGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#fde68a" stopOpacity="1" />
              <Stop offset="0.5" stopColor="#facc15" stopOpacity="0.45" />
              <Stop offset="1" stopColor="#facc15" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="32" cy="59" rx="21" ry="3" fill="#000" opacity={0.3} />
          <AnimatedCircle
            cx="32"
            cy="18"
            fill="url(#wGlow)"
            animatedProps={glowProps}
          />
          <Rect x="5" y="22" width="54" height="36" rx="10" fill="#4c1d95" />
          <Rect x="5" y="17" width="54" height="38" rx="10" fill="#2e1065" />
          {/* Lid lying back behind the wallet once it is open */}
          <AnimatedRect
            x="8"
            y="3"
            width="48"
            height="18"
            rx="9"
            fill="#6d28d9"
            animatedProps={underside}
          />
        </Svg>

        {/* Money: card, two notes and two coins, each in its own layer.
            Clipped at the pocket's edge, so nothing can show in front of or
            below the pocket, whatever order the phone draws the layers in. */}
        <View
          style={{
            position: "absolute",
            zIndex: 1,
            left: -CLIP_PAD,
            top: -HEAD * K,
            width: SIZE + CLIP_PAD * 2,
            height: (POCKET_Y + HEAD) * K,
            overflow: "hidden",
          }}
        >
          <Rise v={card} box={{ x: 4, y: 20, w: 34, h: 33 }} rise={30} dx={-5}>
            <BankCard />
          </Rise>
          <Rise v={note2} box={{ x: 12, y: 21, w: 42, h: 24 }} rise={28} dx={4}>
            <Note
              id="n200"
              x={14}
              y={24}
              rot={7}
              value="200"
              c1="#fde68a"
              c2="#f59e0b"
              ink="#7a4304"
            />
          </Rise>
          <Rise v={note1} box={{ x: 10, y: 17, w: 42, h: 24 }} rise={36}>
            <Note
              id="n500"
              x={12}
              y={20}
              rot={-7}
              value="500"
              c1="#dfe4d5"
              c2="#9aa68a"
              ink="#3d4733"
            />
          </Rise>
          <Rise v={coinA} box={coinBox(46, 26, 5.5)} rise={38} spin>
            <RupeeCoin
              id="cGold"
              cx={46}
              cy={26}
              r={5.5}
              face1="#fef08a"
              face2="#eab308"
              rim="#a16207"
            />
          </Rise>
          <Rise v={coinB} box={coinBox(19, 26, 4.8)} rise={30} spin>
            <RupeeCoin
              id="cSilver"
              cx={19}
              cy={26}
              r={4.8}
              face1="#f8fafc"
              face2="#9ca3af"
              rim="#4b5563"
            />
          </Rise>
        </View>

        {/* Front panel: the lower half of the wallet */}
        <Svg
          width={SIZE}
          height={H}
          viewBox={VIEWBOX}
          style={[fill, { zIndex: 2 }]}
        >
          <Defs>
            <SvgGradient id="wBody" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#a78bfa" />
              <Stop offset="1" stopColor="#6d28d9" />
            </SvgGradient>
          </Defs>
          <Path
            d="M5 31 H59 V45 a10 10 0 0 1 -10 10 H15 a10 10 0 0 1 -10 -10 Z"
            fill="url(#wBody)"
          />
          {/* Shadow the pocket casts on the money just above its edge */}
          <Rect
            x="5"
            y="27.5"
            width="54"
            height="3.5"
            fill="#1e1b4b"
            opacity={0.35}
          />
          {/* Raised lip of the pocket, in front of the money */}
          <Rect
            x="4"
            y="29.5"
            width="56"
            height="3.4"
            rx="1.7"
            fill="#c4b5fd"
          />
          <Rect
            x="4"
            y="32"
            width="56"
            height="1.2"
            fill="#4c1d95"
            opacity={0.5}
          />
          <Rect
            x="9"
            y="38"
            width="46"
            height="13"
            rx="6"
            fill="none"
            stroke="#fff"
            strokeOpacity={0.3}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </Svg>

        {/* Lid: swings up around its top edge */}
        <Animated.View
          style={[
            {
              position: "absolute",
              zIndex: 3,
              top: 0,
              left: 0,
              width: SIZE,
              height: SIZE,
              backfaceVisibility: "hidden",
            },
            lidStyle,
          ]}
        >
          <Svg width={SIZE} height={H} viewBox={VIEWBOX} style={fill}>
            <Defs>
              <SvgGradient id="wLid" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#ddd6fe" />
                <Stop offset="1" stopColor="#8b5cf6" />
              </SvgGradient>
              <SvgGradient id="wClasp" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#fef08a" />
                <Stop offset="1" stopColor="#f59e0b" />
              </SvgGradient>
            </Defs>
            <Path
              d="M5 30 a10 10 0 0 1 10 -10 H49 a10 10 0 0 1 10 10 V33 a5 5 0 0 1 -5 5 H38 l-6 5 l-6 -5 H10 a5 5 0 0 1 -5 -5 Z"
              fill="#4c1d95"
            />
            <Path
              d="M5 27 a10 10 0 0 1 10 -10 H49 a10 10 0 0 1 10 10 V30 a5 5 0 0 1 -5 5 H38 l-6 5 l-6 -5 H10 a5 5 0 0 1 -5 -5 Z"
              fill="url(#wLid)"
            />
            <Path
              d="M13 19.5 H51 a7 7 0 0 1 5 2 a10 10 0 0 0 -8 -1 H16 a10 10 0 0 0 -8 1 a7 7 0 0 1 5 -2 Z"
              fill="#fff"
              opacity={0.4}
            />
            <Circle cx="32" cy="32.6" r="4.4" fill="#b45309" />
            <Circle cx="32" cy="31.8" r="4" fill="url(#wClasp)" />
            <Circle cx="30.9" cy="30.7" r="1.1" fill="#fff" opacity={0.85} />
          </Svg>
        </Animated.View>
      </View>
    </Animated.View>
  );
}
