import React, { createContext, useCallback, useContext, useState } from "react";
import { C } from "../theme";

type ToastKind = "info" | "error" | "success";

interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  showInfo(message: string): void;
  showError(message: string): void;
  showSuccess(message: string): void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((message: string, kind: ToastKind) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const value: ToastContextValue = {
    showInfo: (m) => push(m, "info"),
    showError: (m) => push(m, "error"),
    showSuccess: (m) => push(m, "success"),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        style={{
          position: "fixed",
          bottom: 16,
          right: 16,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          zIndex: 2000,
        }}
      >
        {toasts.map((t) => {
          const bg =
            t.kind === "error"
              ? C.errorBg
              : t.kind === "success"
              ? C.successBg
              : C.blueFaint;
          const border =
            t.kind === "error"
              ? "#fecaca"
              : t.kind === "success"
              ? "#bbf7d0"
              : C.border;
          const color =
            t.kind === "error"
              ? C.error
              : t.kind === "success"
              ? C.success
              : C.textMid;

          return (
            <div
              key={t.id}
              style={{
                minWidth: 220,
                maxWidth: 320,
                background: bg,
                borderRadius: 10,
                padding: "10px 12px",
                border: `1px solid ${border}`,
                color,
                fontSize: 12.5,
                boxShadow: "0 8px 24px rgba(15,23,42,0.25)",
              }}
            >
              {t.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}

