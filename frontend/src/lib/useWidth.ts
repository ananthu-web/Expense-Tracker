import { useEffect, useRef, useState } from 'react';

/** Measured width of an element (like onLayout on the phone). */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setW(el.getBoundingClientRect().width);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** True once the element is on screen (clear of the tab bar). Stays true. */
export function useRevealed<T extends HTMLElement>(ready: boolean) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.6, rootMargin: '0px 0px -110px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ready]);
  return [ref, seen && ready] as const;
}
