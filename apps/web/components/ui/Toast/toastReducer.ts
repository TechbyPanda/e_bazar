export type ToastContent = {
  message: string;
  link?: { href: string; label: string };
};

export type Toast = ToastContent & { id: number };

type ToastAction = { type: "add"; toast: Toast } | { type: "remove"; id: number };

export const MAX_TOASTS = 3;

/** All rules for the list of toasts, newest last. */
export function toastReducer(toasts: Toast[], action: ToastAction): Toast[] {
  switch (action.type) {
    case "add": {
      // The same message again replaces the old one, which starts its time anew.
      const others = toasts.filter((toast) => toast.message !== action.toast.message);
      return [...others, action.toast].slice(-MAX_TOASTS);
    }
    case "remove":
      return toasts.filter((toast) => toast.id !== action.id);
  }
}
