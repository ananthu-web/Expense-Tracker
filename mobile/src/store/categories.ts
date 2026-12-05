import { create } from "zustand";
import { api } from "@/lib/api";

export interface Category {
  _id: string;
  name: string;
  type: "Expense" | "Income";
}

interface CategoryState {
  items: Category[];
  loaded: boolean;
  load: () => Promise<void>;
  add: (name: string, type: Category["type"]) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clear: () => void;
}

// The list lives in MongoDB (per user). Deleting only hides the name from the
// picker; transactions already saved keep their category.
export const useCategoryStore = create<CategoryState>((set, get) => ({
  items: [],
  loaded: false,
  load: async () => {
    const { data } = await api.get<Category[]>("/api/categories");
    set({ items: data, loaded: true });
  },
  add: async (name, type) => {
    const { data } = await api.post<Category>("/api/categories", {
      name,
      type,
    });
    set({ items: [...get().items, data] });
  },
  remove: async (id) => {
    await api.delete(`/api/categories/${id}`);
    set({ items: get().items.filter((c) => c._id !== id) });
  },
  clear: () => set({ items: [], loaded: false }),
}));
