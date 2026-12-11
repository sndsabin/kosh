import type { ConfirmOptions } from "@/types";
import { create } from "zustand";

interface ConfirmState {
  open:
    | (ConfirmOptions & {
        resolve: (confirmed: boolean) => void;
      })
    | null;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  close: (confirmed: boolean) => void;
}

export const useConfirmStore = create<ConfirmState>()((set, get) => ({
  open: null,
  confirm: (options: ConfirmOptions) => {
    return new Promise((resolve) => {
      set({
        open: {
          ...options,
          resolve,
        },
      });
    });
  },
  close: (confirmed: boolean) => {
    get().open?.resolve(confirmed);
    set({ open: null });
  },
}));
