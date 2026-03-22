"use client";

// A minimal toast system — no library needed.
// Usage:
//   const { toasts, toast } = useToast();
//   <Toasts toasts={toasts} />
//   toast("Saved!", "success");
//   toast("Something went wrong", "error");

import { useState, useCallback } from "react";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  return { toasts, toast };
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div style={{
      position: "fixed",
      bottom: 24,
      right: 24,
      display: "flex",
      flexDirection: "column",
      gap: 8,
      zIndex: 9999,
    }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            padding: "12px 18px",
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 500,
            color: "white",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            background:
              t.type === "success" ? "#22c55e"
              : t.type === "error" ? "#ef4444"
              : "#5b5bd6",
            animation: "fadeIn 0.2s ease",
          }}
        >
          {t.message}
        </div>
      ))}
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }`}</style>
    </div>
  );
}
