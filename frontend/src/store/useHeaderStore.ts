import { create } from 'zustand';

/** Has the current page been scrolled down? Drives the header bar's background. */
export const useHeaderStore = create<{ scrolled: boolean; setScrolled: (v: boolean) => void }>((set) => ({
  scrolled: false,
  setScrolled: (v) => set((s) => (s.scrolled === v ? s : { scrolled: v })),
}));
