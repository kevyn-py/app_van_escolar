"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CircleCheck, TriangleAlert, Undo2, X } from "lucide-react";

export interface ToastOptions {
  message: string;
  tone?: "success" | "error" | "info";
  actionLabel?: string;
  onAction?: () => void;
  /** Duração em ms (padrão 5000 — RN-11). */
  duration?: number;
}

interface ToastState extends ToastOptions {
  id: number;
}

const ToastContext = createContext<{ show: (t: ToastOptions) => void; dismiss: () => void } | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback((t: ToastOptions) => {
    if (timer.current) clearTimeout(timer.current);
    const id = Date.now();
    setToast({ ...t, id });
    timer.current = setTimeout(() => setToast((cur) => (cur?.id === id ? null : cur)), t.duration ?? 5000);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);
  const tone = toast?.tone ?? "info";

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-6 md:left-60"
      >
        {toast && (
          <div
            key={toast.id}
            role={tone === "error" ? "alert" : "status"}
            className={`toast-in pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl px-4 py-3 shadow-2xl ring-1 ring-road2 ${
              tone === "error" ? "bg-falta text-asphalt" : "bg-sheet text-ink"
            }`}
          >
            {tone === "error" ? (
              <TriangleAlert className="size-5 shrink-0" aria-hidden />
            ) : (
              <CircleCheck className="size-5 shrink-0 text-ok" aria-hidden />
            )}
            <p className="flex-1 text-[15px] font-semibold leading-snug">{toast.message}</p>
            {toast.actionLabel && toast.onAction ? (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismiss();
                }}
                className="flex min-h-11 items-center gap-1.5 rounded-xl bg-lane px-3 font-bold uppercase tracking-[0.06em] text-asphalt hover:brightness-95"
              >
                <Undo2 className="size-4" aria-hidden />
                {toast.actionLabel}
              </button>
            ) : (
              <button
                type="button"
                onClick={dismiss}
                aria-label="Fechar aviso"
                className="flex size-11 items-center justify-center rounded-xl hover:bg-black/10"
              >
                <X className="size-5" aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast deve ser usado dentro de ToastProvider");
  return ctx;
}
