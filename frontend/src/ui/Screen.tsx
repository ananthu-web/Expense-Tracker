'use client';

import { useEffect, type CSSProperties, type ReactNode, type Ref, type UIEvent } from 'react';
import { BOTTOM_PAD, TOP_PAD } from '../lib/layout';
import { useDesktop } from '../lib/useDesktop';
import { useHeaderStore } from '../store/useHeaderStore';

/** Scrolling page under the fixed header and above the floating tab bar. */
export function Screen({
  children,
  gap = 18,
  scrollRef,
  onScroll,
  style,
  maxWidth = 1080,
}: {
  children: ReactNode;
  gap?: number;
  scrollRef?: Ref<HTMLDivElement>;
  onScroll?: (e: UIEvent<HTMLDivElement>) => void;
  style?: CSSProperties;
  maxWidth?: number;
}) {
  const desktop = useDesktop();
  const setScrolled = useHeaderStore((s) => s.setScrolled);
  useEffect(() => {
    setScrolled(false);
  }, [setScrolled]);
  return (
    <div
      ref={scrollRef}
      className="no-scrollbar"
      onScroll={(e) => {
        setScrolled(e.currentTarget.scrollTop > 8);
        onScroll?.(e);
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        paddingTop: desktop ? 36 : TOP_PAD,
        paddingBottom: desktop ? 48 : BOTTOM_PAD,
        paddingLeft: desktop ? 40 : 20,
        paddingRight: desktop ? 40 : 20,
        ...style,
      }}
    >
      <div style={{ width: '100%', maxWidth: desktop ? maxWidth : undefined, alignSelf: 'center', gap }}>{children}</div>
    </div>
  );
}
