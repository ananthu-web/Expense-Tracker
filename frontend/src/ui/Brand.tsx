'use client';

import { motion } from 'framer-motion';
import { Logo } from './Logo';

/** Brand mark, top left of the auth screens (fades down). */
export function Brand({ size = 38 }: { size?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      style={{
        position: 'absolute',
        left: 24,
        top: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <Logo size={size} />
      <div style={{ color: '#fff', fontSize: 18, fontWeight: 800 }}>ExpenseTrack</div>
    </motion.div>
  );
}
