"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type ToastMessage = { id: number; text: string };

const ToastContext = createContext<((text: string) => void) | null>(null);

const VISIBLE_MS = 5000;

/** Confirms in the same words as the button: "Publish" gives "Published". */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<ToastMessage | null>(null);

  const show = useCallback((text: string) => {
    setMessage((last) => ({ id: (last?.id ?? 0) + 1, text }));
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <ToastContext value={show}>
      {children}
      {/* The status region is always in the page. Screen readers miss one added with its text */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-5 bottom-6 z-40 flex justify-center"
      >
        {message && (
          <p
            key={message.id}
            className="rounded-control bg-kola-deep px-5 py-3.5 font-semibold text-white"
          >
            {message.text}
          </p>
        )}
      </div>
    </ToastContext>
  );
}

export function useToast(): (text: string) => void {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast needs a ToastProvider above it");
  return show;
}
