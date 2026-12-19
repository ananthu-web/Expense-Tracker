export type Box = { x: number; y: number; w: number; h: number };

export const BASE_SRC = '/onboarding/layers/base.png';
export const FLOATERS: {
  src: string;
  box: Box;
  amp: number;
  dur: number;
  rot: number;
  delay: number;
}[] = [
  {
    src: '/onboarding/layers/user.png',
    box: { x: 0.70573, y: 0.07875, w: 0.08542, h: 0.10125 },
    amp: 10,
    dur: 2300,
    rot: 6,
    delay: 700,
  },
  {
    src: '/onboarding/layers/pin.png',
    box: { x: 0.78854, y: 0.19312, w: 0.08073, h: 0.095 },
    amp: 12,
    dur: 2700,
    rot: -6,
    delay: 850,
  },
  {
    src: '/onboarding/layers/arrow.png',
    box: { x: 0.17188, y: 0.08625, w: 0.23594, h: 0.16062 },
    amp: 6,
    dur: 2100,
    rot: 0,
    delay: 1000,
  },
  {
    src: '/onboarding/layers/ring.png',
    box: { x: 0.05729, y: 0.40375, w: 0.04583, h: 0.0325 },
    amp: 8,
    dur: 3000,
    rot: 20,
    delay: 1100,
  },
  {
    src: '/onboarding/layers/triangle.png',
    box: { x: 0.85208, y: 0.4175, w: 0.07552, h: 0.08937 },
    amp: 9,
    dur: 2500,
    rot: -14,
    delay: 1200,
  },
];
export const SPARKS: { src: string; box: Box }[] = [
  {
    src: '/onboarding/layers/spark0.png',
    box: { x: 0.6724, y: 0.12375, w: 0.01146, h: 0.01375 },
  },
  {
    src: '/onboarding/layers/spark1.png',
    box: { x: 0.88646, y: 0.35063, w: 0.01146, h: 0.01375 },
  },
  {
    src: '/onboarding/layers/spark2.png',
    box: { x: 0.86458, y: 0.77687, w: 0.01146, h: 0.01312 },
  },
  {
    src: '/onboarding/layers/spark3.png',
    box: { x: 0.17656, y: 0.21063, w: 0.01198, h: 0.0125 },
  },
  {
    src: '/onboarding/layers/spark4.png',
    box: { x: 0.06875, y: 0.51687, w: 0.01094, h: 0.0125 },
  },
  {
    src: '/onboarding/layers/spark5.png',
    box: { x: 0.18125, y: 0.29063, w: 0.01042, h: 0.01312 },
  },
  {
    src: '/onboarding/layers/spark6.png',
    box: { x: 0.75365, y: 0.23688, w: 0.01042, h: 0.0125 },
  },
  {
    src: '/onboarding/layers/spark7.png',
    box: { x: 0.20833, y: 0.7825, w: 0.01198, h: 0.01438 },
  },
  {
    src: '/onboarding/layers/spark8.png',
    box: { x: 0.81771, y: 0.8025, w: 0.01094, h: 0.0125 },
  },
  {
    src: '/onboarding/layers/spark9.png',
    box: { x: 0.175, y: 0.76062, w: 0.01146, h: 0.0125 },
  },
];


// The coins already in the illustration drop in again and again onto the piles.
export const COINS: {
  src: string;
  box: Box;
  delay: number;
  cycle: number;
  drop: number;
}[] = [
  {
    src: '/onboarding/layers/coinD.png',
    box: { x: 0.6599, y: 0.23, w: 0.07344, h: 0.06563 },
    delay: 0,
    cycle: 2400,
    drop: 0.3,
  },
  {
    src: '/onboarding/layers/coinA.png',
    box: { x: 0.10052, y: 0.5725, w: 0.07552, h: 0.06563 },
    delay: 500,
    cycle: 2600,
    drop: 0.34,
  },
  {
    src: '/onboarding/layers/coinC.png',
    box: { x: 0.34219, y: 0.62187, w: 0.10469, h: 0.11937 },
    delay: 1000,
    cycle: 2500,
    drop: 0.38,
  },
  {
    src: '/onboarding/layers/coinE.png',
    box: { x: 0.72292, y: 0.28625, w: 0.07865, h: 0.07812 },
    delay: 1500,
    cycle: 2400,
    drop: 0.3,
  },
  {
    src: '/onboarding/layers/coinB.png',
    box: { x: 0.42708, y: 0.72437, w: 0.08594, h: 0.07312 },
    delay: 2000,
    cycle: 2700,
    drop: 0.36,
  },
  {
    src: '/onboarding/layers/coinF.png',
    box: { x: 0.66615, y: 0.36375, w: 0.08177, h: 0.06313 },
    delay: 2500,
    cycle: 2500,
    drop: 0.32,
  },
];


// Objects cut out of the base picture. They sit exactly on top of themselves,
// then lift / tilt / grow a little, so the piece looks alive without leaving a hole.
export const OBJECTS: {
  src: string;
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
    src: '/onboarding/layers/phone.png',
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
    src: '/onboarding/layers/note.png',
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
    src: '/onboarding/layers/card.png',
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
    src: '/onboarding/layers/bar1.png',
    box: { x: 0.20104, y: 0.26625, w: 0.04479, h: 0.0875 },
    lift: 0,
    dur: 1800,
    delay: 0,
    rot: 0,
    grow: 0.08,
    zoom: 0,
  },
  {
    src: '/onboarding/layers/bar2.png',
    box: { x: 0.25312, y: 0.23125, w: 0.04896, h: 0.0975 },
    lift: 0,
    dur: 1800,
    delay: 250,
    rot: 0,
    grow: 0.09,
    zoom: 0,
  },
  {
    src: '/onboarding/layers/bar3.png',
    box: { x: 0.30833, y: 0.1975, w: 0.04583, h: 0.10375 },
    lift: 0,
    dur: 1800,
    delay: 500,
    rot: 0,
    grow: 0.1,
    zoom: 0,
  },
  {
    src: '/onboarding/layers/bar4.png',
    box: { x: 0.36354, y: 0.15375, w: 0.04531, h: 0.12875 },
    lift: 0,
    dur: 1800,
    delay: 750,
    rot: 0,
    grow: 0.12,
    zoom: 0,
  },
];


// Things happening on the phone screen: the chart spins, the dots light up in turn.
export const DONUT = {
  src: '/onboarding/layers/donut.png',
  box: { x: 0.48646, y: 0.1825, w: 0.0974, h: 0.11688 },
};
export const DOTS = [
  {
    src: '/onboarding/layers/dot0.png',
    box: { x: 0.42448, y: 0.4825, w: 0.03177, h: 0.03812 },
  },
  {
    src: '/onboarding/layers/dot1.png',
    box: { x: 0.46042, y: 0.49688, w: 0.03177, h: 0.03812 },
  },
  {
    src: '/onboarding/layers/dot2.png',
    box: { x: 0.49479, y: 0.5125, w: 0.03177, h: 0.03812 },
  },
  {
    src: '/onboarding/layers/dot3.png',
    box: { x: 0.53073, y: 0.52625, w: 0.03177, h: 0.03812 },
  },
];

