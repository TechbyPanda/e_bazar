"use client";

import { createContext, useCallback, useContext, useReducer, useRef, type ReactNode } from "react";
import { ToastMessage } from "./ToastMessage";
import { toastReducer, type ToastContent } from "./toastReducer";
import styles from "./Toast.module.css";

type ShowToast = (content: ToastContent) => void;

// Holds only the function, which never changes. So a component that can show toasts doesn't render again for each one.
const ToastContext = createContext<ShowToast | null>(null);

/** Shows a short message that goes away by itself: `showToast({ message: "Saved" })`. */
export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast needs a <ToastProvider> around it");
  return showToast;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);
  const lastId = useRef(0);

  const showToast = useCallback((content: ToastContent) => {
    lastId.current += 1;
    dispatch({ type: "add", toast: { ...content, id: lastId.current } });
  }, []);
  const removeToast = useCallback((id: number) => dispatch({ type: "remove", id }), []);

  return (
    <ToastContext value={showToast}>
      {children}
      {/* Always there, also when empty: screen readers only announce what appears inside a region they know. */}
      <ul aria-live="polite" className={styles.list}>
        {toasts.map((toast) => (
          <ToastMessage key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </ul>
    </ToastContext>
  );
}
