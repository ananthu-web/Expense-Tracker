'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { BRAND_H } from '../lib/look';

/** Big gradient button that squishes when pressed. */
export function PrimaryButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      style={{
        width: '100%',
        maxWidth: 460,
        alignSelf: 'center',
        height: 56,
        borderRadius: 14,
        background: BRAND_H,
        opacity: disabled ? 0.85 : 1,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        color: '#fff',
        fontSize: 18,
        fontWeight: 600,
      }}
    >
      {children}
    </motion.button>
  );
}
