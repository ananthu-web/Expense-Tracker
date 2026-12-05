// Generated from the cut-out layers in assets/onboarding/<slide>/ (positions are fractions of the square picture).
import type { ImageSourcePropType } from "react-native";

export type LayerBox = { x: number; y: number; w: number; h: number };
export type SlideLayers = {
  base: ImageSourcePropType;
  floats: { src: ImageSourcePropType; box: LayerBox }[];
  sparks: { src: ImageSourcePropType; box: LayerBox }[];
  /** parts of the picture that pulse in place (e.g. chart bars); they sit on top of the base */
  bars: { src: ImageSourcePropType; box: LayerBox }[];
  /** coloured parts that glow (shine), gently breathe (pulse) or glow one after another (wave) */
  shines?: {
    src: ImageSourcePropType;
    box: LayerBox;
    mode: "shine" | "pulse" | "wave";
  }[];
  /** a piece that flies in along `from` (unit direction it comes from), hits at `tip` (fraction of its box) */
  arrow?: {
    src: ImageSourcePropType;
    box: LayerBox;
    tip: { x: number; y: number };
    from: { x: number; y: number };
  };
};

export const SLIDE_LAYERS: Record<"wallet" | "chart" | "target", SlideLayers> =
  {
    wallet: {
      base: require("../../assets/onboarding/wallet/base.png"),
      floats: [
        {
          src: require("../../assets/onboarding/wallet/c0.png"),
          box: { x: 0.39648, y: 0.104, w: 0.18213, h: 0.22168 },
        },
        {
          src: require("../../assets/onboarding/wallet/c1.png"),
          box: { x: 0.49023, y: 0.14551, w: 0.2002, h: 0.21582 },
        },
        {
          src: require("../../assets/onboarding/wallet/c2.png"),
          box: { x: 0.58447, y: 0.21582, w: 0.20215, h: 0.20312 },
        },
        {
          src: require("../../assets/onboarding/wallet/c3.png"),
          box: { x: 0.64844, y: 0.31055, w: 0.21387, h: 0.17676 },
        },
        {
          src: require("../../assets/onboarding/wallet/f1.png"),
          box: { x: 0.32471, y: 0.12109, w: 0.09229, h: 0.09814 },
        },
        {
          src: require("../../assets/onboarding/wallet/f3.png"),
          box: { x: 0.25, y: 0.20752, w: 0.08057, h: 0.08154 },
        },
        {
          src: require("../../assets/onboarding/wallet/f2.png"),
          box: { x: 0.19385, y: 0.30078, w: 0.08398, h: 0.08691 },
        },
        {
          src: require("../../assets/onboarding/wallet/f4.png"),
          box: { x: 0.1665, y: 0.39941, w: 0.06641, h: 0.06885 },
        },
        {
          src: require("../../assets/onboarding/wallet/f6.png"),
          box: { x: 0.21436, y: 0.49463, w: 0.04834, h: 0.05371 },
        },
        {
          src: require("../../assets/onboarding/wallet/f5.png"),
          box: { x: 0.72217, y: 0.47998, w: 0.0498, h: 0.05811 },
        },
        {
          src: require("../../assets/onboarding/wallet/f7.png"),
          box: { x: 0.72021, y: 0.55469, w: 0.0498, h: 0.04248 },
        },
        {
          src: require("../../assets/onboarding/wallet/f8.png"),
          box: { x: 0.62891, y: 0.47998, w: 0.0415, h: 0.04785 },
        },
      ],
      sparks: [
        {
          src: require("../../assets/onboarding/wallet/s0.png"),
          box: { x: 0.61963, y: 0.45166, w: 0.19678, h: 0.16797 },
        },
        {
          src: require("../../assets/onboarding/wallet/s1.png"),
          box: { x: 0.60352, y: 0.47363, w: 0.19385, h: 0.11377 },
        },
      ],
      bars: [],
    },
    chart: {
      base: require("../../assets/onboarding/chart/base.png"),
      floats: [
        {
          src: require("../../assets/onboarding/chart/f0.png"),
          box: { x: 0.19434, y: 0.08936, w: 0.29395, h: 0.29102 },
        },
        {
          src: require("../../assets/onboarding/chart/f1.png"),
          box: { x: 0.09717, y: 0.35547, w: 0.05908, h: 0.08105 },
        },
        {
          src: require("../../assets/onboarding/chart/f2.png"),
          box: { x: 0.64844, y: 0.19336, w: 0.0542, h: 0.0835 },
        },
        {
          src: require("../../assets/onboarding/chart/f3.png"),
          box: { x: 0.84717, y: 0.35254, w: 0.0542, h: 0.0835 },
        },
        {
          src: require("../../assets/onboarding/chart/f4.png"),
          box: { x: 0.58203, y: 0.146, w: 0.0542, h: 0.0835 },
        },
      ],
      sparks: [
        {
          src: require("../../assets/onboarding/chart/s0.png"),
          box: { x: 0.06055, y: 0.18799, w: 0.47998, h: 0.35449 },
        },
        {
          src: require("../../assets/onboarding/chart/s1.png"),
          box: { x: 0.16504, y: 0.20947, w: 0.70947, h: 0.23682 },
        },
      ],
      bars: [
        {
          src: require("../../assets/onboarding/chart/b0.png"),
          box: { x: 0.51221, y: 0.49414, w: 0.05029, h: 0.06689 },
        },
        {
          src: require("../../assets/onboarding/chart/b1.png"),
          box: { x: 0.54883, y: 0.44873, w: 0.04932, h: 0.09326 },
        },
        {
          src: require("../../assets/onboarding/chart/b2.png"),
          box: { x: 0.58545, y: 0.40869, w: 0.0498, h: 0.11279 },
        },
        {
          src: require("../../assets/onboarding/chart/b3.png"),
          box: { x: 0.62158, y: 0.37061, w: 0.04932, h: 0.13135 },
        },
        {
          src: require("../../assets/onboarding/chart/b4.png"),
          box: { x: 0.65723, y: 0.35303, w: 0.05029, h: 0.12842 },
        },
        {
          src: require("../../assets/onboarding/chart/b5.png"),
          box: { x: 0.69336, y: 0.29102, w: 0.0498, h: 0.1709 },
        },
      ],
      shines: [
        {
          src: require("../../assets/onboarding/chart/sh_pie.png"),
          box: { x: 0.22656, y: 0.4541, w: 0.22461, h: 0.14648 },
          mode: "pulse",
        },
        {
          src: require("../../assets/onboarding/chart/sh_pie2.png"),
          box: { x: 0.41797, y: 0.39551, w: 0.10156, h: 0.0752 },
          mode: "shine",
        },
        {
          src: require("../../assets/onboarding/chart/sh_pie3.png"),
          box: { x: 0.57422, y: 0.29785, w: 0.10156, h: 0.08105 },
          mode: "shine",
        },
        {
          src: require("../../assets/onboarding/chart/sh_grow.png"),
          box: { x: 0.73047, y: 0.27832, w: 0.10156, h: 0.08496 },
          mode: "shine",
        },
        {
          src: require("../../assets/onboarding/chart/sh_rev.png"),
          box: { x: 0.65723, y: 0.5918, w: 0.08691, h: 0.11328 },
          mode: "shine",
        },
        {
          src: require("../../assets/onboarding/chart/sh_donut.png"),
          box: { x: 0.44434, y: 0.73047, w: 0.0752, h: 0.0625 },
          mode: "shine",
        },
        {
          src: require("../../assets/onboarding/chart/sh_pct.png"),
          box: { x: 0.50293, y: 0.39551, w: 0.05859, h: 0.03906 },
          mode: "shine",
        },
        {
          src: require("../../assets/onboarding/chart/sh_ra0.png"),
          box: { x: 0.79102, y: 0.59961, w: 0.02539, h: 0.01074 },
          mode: "wave",
        },
        {
          src: require("../../assets/onboarding/chart/sh_ra1.png"),
          box: { x: 0.79492, y: 0.58252, w: 0.04346, h: 0.02783 },
          mode: "wave",
        },
        {
          src: require("../../assets/onboarding/chart/sh_ra2.png"),
          box: { x: 0.81641, y: 0.57764, w: 0.0376, h: 0.02783 },
          mode: "wave",
        },
        {
          src: require("../../assets/onboarding/chart/sh_ra3.png"),
          box: { x: 0.82422, y: 0.56299, w: 0.04541, h: 0.0332 },
          mode: "wave",
        },
        {
          src: require("../../assets/onboarding/chart/sh_ra4.png"),
          box: { x: 0.84229, y: 0.55615, w: 0.04297, h: 0.03125 },
          mode: "wave",
        },
        {
          src: require("../../assets/onboarding/chart/sh_ra5.png"),
          box: { x: 0.86914, y: 0.5542, w: 0.03174, h: 0.02393 },
          mode: "wave",
        },
      ],
    },
    target: {
      base: require("../../assets/onboarding/target/base.png"),
      floats: [
        {
          src: require("../../assets/onboarding/target/f0.png"),
          box: { x: 0.73877, y: 0.69482, w: 0.06787, h: 0.0708 },
        },
        {
          src: require("../../assets/onboarding/target/f1.png"),
          box: { x: 0.19336, y: 0.73535, w: 0.06201, h: 0.06494 },
        },
        {
          src: require("../../assets/onboarding/target/f2.png"),
          box: { x: 0.6499, y: 0.11963, w: 0.04492, h: 0.06104 },
        },
        {
          src: require("../../assets/onboarding/target/f3.png"),
          box: { x: 0.13428, y: 0.24365, w: 0.04639, h: 0.05664 },
        },
        {
          src: require("../../assets/onboarding/target/f4.png"),
          box: { x: 0.14502, y: 0.67969, w: 0.06201, h: 0.03809 },
        },
        {
          src: require("../../assets/onboarding/target/f5.png"),
          box: { x: 0.78174, y: 0.63379, w: 0.04199, h: 0.0376 },
        },
        {
          src: require("../../assets/onboarding/target/f6.png"),
          box: { x: 0.7002, y: 0.76221, w: 0.03467, h: 0.03613 },
        },
        {
          src: require("../../assets/onboarding/target/f7.png"),
          box: { x: 0.6001, y: 0.11279, w: 0.03467, h: 0.03662 },
        },
        {
          src: require("../../assets/onboarding/target/f8.png"),
          box: { x: 0.23877, y: 0.14111, w: 0.03613, h: 0.03857 },
        },
        {
          src: require("../../assets/onboarding/target/f9.png"),
          box: { x: 0.27051, y: 0.79102, w: 0.03174, h: 0.0332 },
        },
      ],
      sparks: [
        {
          src: require("../../assets/onboarding/target/s0.png"),
          box: { x: 0.11035, y: 0.10645, w: 0.70801, h: 0.75928 },
        },
        {
          src: require("../../assets/onboarding/target/s1.png"),
          box: { x: 0.11279, y: 0.10791, w: 0.72852, h: 0.76465 },
        },
      ],
      bars: [],
      arrow: {
        src: require("../../assets/onboarding/target/dart.png"),
        box: { x: 0.50439, y: 0.18701, w: 0.39355, h: 0.30371 },
        tip: { x: 0.0136, y: 0.9662 },
        from: { x: 0.8254, y: -0.5646 },
      },
    },
  };

// Square crop (fractions of the full picture) that trims the empty margins around the artwork.
export const SLIDE_CROPS: Record<
  keyof typeof SLIDE_LAYERS,
  { x: number; y: number; s: number }
> = {
  wallet: { x: 0.10913, y: 0.09229, s: 0.81641 },
  chart: { x: 0.00684, y: 0.01758, s: 0.95898 },
  target: { x: 0.09961, y: 0.08594, s: 0.80713 },
};
