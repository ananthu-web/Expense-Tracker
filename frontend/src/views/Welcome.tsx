'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useSize } from '../lib/useSize';
import { Brand } from '../ui/Brand';
import { Glow } from '../ui/Glow';
import { HeroScene } from '../ui/HeroScene';
import { PrimaryButton } from '../ui/PrimaryButton';

// hero picture has transparent, feathered edges, so it blends into the gradient
const HERO_RATIO = 1920 / 1600;

export default function Welcome() {
  const router = useRouter();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const heroWidth = Math.min(w * 0.92, 420);
  const heroHeight = heroWidth / HERO_RATIO;

  return (
    <div ref={ref} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      <div
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 24px)',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)',
        }}
      >
        <Brand />

        {/* Illustration (transparent pictures) */}
        <div style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Glow size={heroWidth * 0.8} max={0.25} />
          {w > 0 && <HeroScene key={heroWidth} width={heroWidth} height={heroHeight} />}
        </div>

        <div style={{ width: '100%', alignItems: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, type: 'spring', damping: 14, stiffness: 100 }}
            style={{
              marginBottom: 12,
              textAlign: 'center',
              fontSize: 30,
              fontWeight: 700,
              lineHeight: '38px',
              color: '#fff',
            }}
          >
            Track Your Spending. Control Your Money.
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            style={{ marginBottom: 40, textAlign: 'center', fontSize: 16, color: 'rgba(255,255,255,0.85)' }}
          >
            Track expenses with smart insights.
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, type: 'spring', damping: 13, stiffness: 100 }}
            style={{ width: '100%' }}
          >
            <PrimaryButton onClick={() => router.push('/onboarding')}>Get Started</PrimaryButton>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
