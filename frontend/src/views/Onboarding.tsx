'use client';

import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SLIDE_LAYERS } from '../lib/slideLayers';
import { useSize } from '../lib/useSize';
import { Brand } from '../ui/Brand';
import { Glow } from '../ui/Glow';
import { HeroScene } from '../ui/HeroScene';
import { PrimaryButton } from '../ui/PrimaryButton';
import { SlideScene } from '../ui/SlideScene';

type Slide = { id: string; scene: keyof typeof SLIDE_LAYERS | 'hero'; title: string; description: string };

const SLIDES: Slide[] = [
  {
    id: 'welcome',
    scene: 'hero',
    title: 'Track Your Spending. Control Your Money.',
    description: 'Track expenses with smart insights.',
  },
  {
    id: 'track',
    scene: 'wallet',
    title: 'Track Expenses Easily',
    description: 'Add and manage your daily spending with beautiful minimalist interfaces.',
  },
  {
    id: 'understand',
    scene: 'chart',
    title: 'Understand Your Spending',
    description: 'Interactive visual insights and reports to know exactly where your money goes.',
  },
  {
    id: 'control',
    scene: 'target',
    title: 'Stay in Control',
    description: 'Build better financial habits and seamlessly reach your lifestyle goals.',
  },
];

const HERO_RATIO = 1920 / 1600;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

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
  scrollX: MotionValue<number>;
  width: number;
  size: number;
}) {
  // image slides + fades with the swipe; text slides a bit slower (parallax)
  const imageStyle = useTransform(scrollX, (sx) => {
    const d = (sx - index * width) / width;
    const a = Math.abs(d);
    return {
      opacity: 1 - 0.8 * clamp01(a),
      transform: `translateX(${-d * width * 0.25}px) scale(${1 - 0.18 * clamp01(a)})`,
    };
  });
  const textStyle = useTransform(scrollX, (sx) => {
    const d = (sx - index * width) / width;
    return { opacity: 1 - clamp01(Math.abs(d) / 0.7), transform: `translateX(${-d * width * 0.1}px)` };
  });
  const move = useTransform(scrollX, (sx) => `translateX(${index * width - sx}px)`);
  const imgOpacity = useTransform(imageStyle, (s) => s.opacity);
  const imgTransform = useTransform(imageStyle, (s) => s.transform);
  const txtOpacity = useTransform(textStyle, (s) => s.opacity);
  const txtTransform = useTransform(textStyle, (s) => s.transform);

  return (
    <motion.div style={{ position: 'absolute', top: 0, left: 0, width, alignItems: 'center', padding: '0 32px', transform: move }}>
      <motion.div
        style={{ width: size, height: size, marginTop: 32, opacity: imgOpacity, transform: imgTransform }}
      >
        {slide.scene === 'hero' ? (
          <div style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Glow size={size * 0.8} max={0.25} />
            <HeroScene width={size} height={size / HERO_RATIO} />
          </div>
        ) : (
          <SlideScene name={slide.scene} size={size} active={active} />
        )}
      </motion.div>
      <motion.div style={{ marginTop: 16, alignItems: 'center', opacity: txtOpacity, transform: txtTransform }}>
        <div style={{ marginBottom: 12, textAlign: 'center', fontSize: 28, fontWeight: 800, color: '#fff' }}>{slide.title}</div>
        <div style={{ padding: '0 8px', textAlign: 'center', fontSize: 16, lineHeight: '24px', color: 'rgba(255,255,255,0.8)' }}>
          {slide.description}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Dot({ index, scrollX, width }: { index: number; scrollX: MotionValue<number>; width: number }) {
  const near = useTransform(scrollX, (sx) => clamp01(1 - Math.abs(sx / width - index)));
  const w = useTransform(near, (n) => 8 + n * 24);
  const opacity = useTransform(near, (n) => 0.3 + n * 0.7);
  return <motion.div style={{ height: 8, borderRadius: 4, backgroundColor: '#ffffff', width: w, opacity }} />;
}

export default function Onboarding() {
  const router = useRouter();
  const [ref, { w: width, h: height }] = useSize<HTMLDivElement>();
  const scrollX = useMotionValue(0); // = page * width while at rest, follows the finger while dragging
  const [page, setPage] = useState(0);
  const size = Math.min(width * 0.96, height * 0.46, 430);
  const last = page === SLIDES.length - 1;
  const stageHeight = size + 150 + 32;

  // Keep the current slide in place when the window is resized
  useEffect(() => {
    scrollX.set(page * width);
  }, [width, page, scrollX]);

  const goTo = (i: number) => {
    const n = Math.max(0, Math.min(SLIDES.length - 1, i));
    setPage(n);
    animate(scrollX, n * width, { type: 'spring', damping: 20, stiffness: 160 });
  };

  const finish = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    router.replace('/login');
  };

  const next = () => {
    if (last) return finish();
    goTo(page + 1);
  };

  return (
    <div ref={ref} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {/* top bar: logo */}
      <Brand size={34} />

      <motion.div
        onPan={(_, info) => scrollX.set(page * width - info.offset.x)}
        onPanEnd={(_, info) => {
          if (info.offset.x < -width * 0.2 || info.velocity.x < -500) goTo(page + 1);
          else if (info.offset.x > width * 0.2 || info.velocity.x > 500) goTo(page - 1);
          else goTo(page);
        }}
        style={{
          position: 'absolute',
          top: 'calc(env(safe-area-inset-top, 0px) + 12px + 34px + 16px)',
          left: 0,
          width,
          height: stageHeight,
          overflow: 'hidden',
          touchAction: 'pan-y',
        }}
      >
        {width > 0 &&
          SLIDES.map((s, i) => (
            <SlideView key={`${s.id}-${width}`} active={page === i} slide={s} index={i} scrollX={scrollX} width={width} size={size} />
          ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: 'center',
          gap: 28,
          padding: '0 32px',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)',
        }}
      >
        <div style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {SLIDES.map((s, i) => (
            <Dot key={`${s.id}-${width}`} index={i} scrollX={scrollX} width={width || 1} />
          ))}
        </div>

        <PrimaryButton onClick={next}>{last ? 'Start Tracking' : page === 0 ? 'Get Started' : 'Next'}</PrimaryButton>
      </motion.div>
    </div>
  );
}
