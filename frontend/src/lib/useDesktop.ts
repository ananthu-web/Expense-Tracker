import { useSyncExternalStore } from 'react';

const QUERY = '(min-width: 820px)';

/** True on desktop-width screens (sidebar layout); false on phones/tablets. */
export function useDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(QUERY);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
