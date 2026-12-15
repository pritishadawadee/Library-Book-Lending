import { create } from 'zustand';

export type ToastKind = 'success' | 'error';

export interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastState {
  toasts: Toast[];
  showToast: (message: string, kind?: ToastKind) => void;
  dismissToast: (id: number) => void;
}

const TOAST_DURATION_MS = 5000;
let nextToastId = 1;

/** Global because feedback must survive navigation (e.g. "Book added" after redirecting). */
export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],

  showToast: (message, kind = 'success') => {
    const id = nextToastId++;
    set((state) => ({ toasts: [...state.toasts, { id, message, kind }] }));
    setTimeout(() => get().dismissToast(id), TOAST_DURATION_MS);
  },

  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
