import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

const KEY = "hasSeenOnboarding";

interface OnboardingState {
  /** null until read from storage */
  seen: boolean | null;
  hydrate: () => Promise<void>;
  complete: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  seen: null,
  hydrate: async () => {
    set({ seen: (await AsyncStorage.getItem(KEY)) === "true" });
  },
  complete: () => {
    set({ seen: true });
    void AsyncStorage.setItem(KEY, "true");
  },
}));
