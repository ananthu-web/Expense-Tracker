import { create } from "zustand";

/** True once the animated splash has finished and the app is actually visible. */
export const useAppReady = create<{ splashDone: boolean; finish: () => void }>(
  (set) => ({ splashDone: false, finish: () => set({ splashDone: true }) }),
);
