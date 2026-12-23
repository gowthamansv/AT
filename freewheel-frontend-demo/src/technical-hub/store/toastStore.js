import { create } from "zustand";

/* Small transient notifications for configurator actions */
export const useToast = create((set) => ({
  toasts: [],
  show: (text, tone = "info") => {
    const id = Date.now() + Math.random();
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200);
  },
}));
