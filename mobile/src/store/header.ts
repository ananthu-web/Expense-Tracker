import { create } from "zustand";

/** Per-tab flag: has that tab's list been scrolled down? Drives the header bar. */
type HeaderState = {
  scrolled: Record<string, boolean>;
  setScrolled: (tab: string, value: boolean) => void;
};

export const useHeaderStore = create<HeaderState>((set) => ({
  scrolled: {},
  setScrolled: (tab, value) =>
    set((s) =>
      s.scrolled[tab] === value
        ? s
        : { scrolled: { ...s.scrolled, [tab]: value } },
    ),
}));
