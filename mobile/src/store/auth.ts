import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { api } from "@/lib/api";
import { useCategoryStore } from "@/store/categories";

const KEY = "auth";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  /** false until the saved login has been read from the phone */
  hydrated: boolean;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  /** POST to an auth endpoint, then keep the login on the phone. */
  const signIn = async (path: string, body: object) => {
    const { data } = await api.post<AuthUser & { token: string }>(path, body);
    const { token, ...user } = data;
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    await SecureStore.setItemAsync(KEY, JSON.stringify({ user, token }));
    set({ user, token });
  };

  return {
    user: null,
    token: null,
    hydrated: false,
    hydrate: async () => {
      try {
        const raw = await SecureStore.getItemAsync(KEY);
        if (raw) {
          const { user, token } = JSON.parse(raw) as {
            user: AuthUser;
            token: string;
          };
          api.defaults.headers.common.Authorization = `Bearer ${token}`;
          set({ user, token });
        }
      } catch {
        // unreadable saved login -> just start signed out
      }
      set({ hydrated: true });
    },
    login: (email, password) =>
      signIn("/api/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      }),
    register: (name, email, password) =>
      signIn("/api/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      }),
    updateName: async (name) => {
      const { data } = await api.put<AuthUser & { token: string }>(
        "/api/auth/profile",
        { name: name.trim() },
      );
      const { token, ...user } = data;
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      await SecureStore.setItemAsync(KEY, JSON.stringify({ user, token }));
      set({ user, token });
    },
    changePassword: async (newPassword) => {
      await api.put("/api/auth/password", { newPassword });
    },
    logout: () => {
      delete api.defaults.headers.common.Authorization;
      void SecureStore.deleteItemAsync(KEY);
      useCategoryStore.getState().clear();
      set({ user: null, token: null });
    },
  };
});
