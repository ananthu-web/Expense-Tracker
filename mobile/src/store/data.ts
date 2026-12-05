import { create } from "zustand";

/** Bumped whenever transactions change, so Home (and later lists) reload. */
export const useDataStore = create<{ version: number; bump: () => void }>(
  (set) => ({
    version: 0,
    bump: () => set((s) => ({ version: s.version + 1 })),
  }),
);
