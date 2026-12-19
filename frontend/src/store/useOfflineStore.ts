import axios from 'axios';
import { create } from 'zustand';
import { useDataStore } from './useDataStore';

const KEY = 'offline-queue';

export type Pending = {
  clientId: string;
  type: 'Expense' | 'Income';
  amount: number;
  category: string;
  date: string;
  notes: string;
};

type State = {
  queue: Pending[];
  message: string;
  syncing: boolean;
  hydrate: () => void;
  enqueue: (t: Omit<Pending, 'clientId'>) => void;
  sync: () => Promise<void>;
  clearMessage: () => void;
};

const persist = (q: Pending[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(q));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
};

export const useOfflineStore = create<State>((set, get) => ({
  queue: [],
  message: '',
  syncing: false,

  hydrate: () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) set({ queue: JSON.parse(raw) as Pending[] });
    } catch {
      /* unreadable queue: start empty */
    }
  },

  enqueue: (t) => {
    const item: Pending = {
      ...t,
      clientId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    };
    const queue = [...get().queue, item];
    set({ queue });
    persist(queue);
  },

  sync: async () => {
    if (get().syncing || get().queue.length === 0) return;
    set({ syncing: true });
    let sent = 0;
    for (const item of [...get().queue]) {
      try {
        await axios.post('/api/transactions', item);
      } catch (e) {
        // Network down or not logged in: keep the rest and try later.
        // A real server rejection (bad data) would block forever, so drop it.
        const status = axios.isAxiosError(e) ? e.response?.status : undefined;
        if (!status || status === 401 || status >= 500) break;
      }
      sent += 1;
      const queue = get().queue.filter((q) => q.clientId !== item.clientId);
      set({ queue });
      persist(queue);
    }
    set({ syncing: false });
    if (sent > 0) {
      useDataStore.getState().bump();
      set({ message: `${sent} offline transaction${sent > 1 ? 's' : ''} synced` });
    }
  },

  clearMessage: () => set({ message: '' }),
}));
