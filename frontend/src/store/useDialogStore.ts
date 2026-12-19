import { create } from 'zustand';

export type DialogButton = {
  text: string;
  style?: 'cancel' | 'destructive' | 'default';
  onPress?: () => void | Promise<void>;
};

type State = {
  dialog: { title: string; message?: string; buttons: DialogButton[] } | null;
  show: (title: string, message?: string, buttons?: DialogButton[]) => void;
  close: () => void;
};

/** Replacement for the phone's Alert.alert. Rendered by <DialogHost />. */
export const useDialogStore = create<State>((set) => ({
  dialog: null,
  show: (title, message, buttons = [{ text: 'OK' }]) => set({ dialog: { title, message, buttons } }),
  close: () => set({ dialog: null }),
}));

export const alertDialog = (title: string, message?: string, buttons?: DialogButton[]) =>
  useDialogStore.getState().show(title, message, buttons);
