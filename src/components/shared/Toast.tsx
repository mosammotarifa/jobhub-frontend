"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface ToastProps {
  message: string;
  type?: "success" | "error";
  durationMs?: number;
  onClose: () => void;
}

export default function Toast({
  message,
  type = "success",
  durationMs = 3500,
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose();
    }, durationMs);

    return () => clearTimeout(timer);
  }, [message, durationMs, onClose]);

  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-[110] flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-xl transition-all ${
        isSuccess
          ? "border-emerald-200 bg-white text-slate-900"
          : "border-red-200 bg-white text-slate-900"
      }`}
    >
      <div
        className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
          isSuccess
            ? "bg-emerald-50 text-emerald-600"
            : "bg-red-50 text-red-600"
        }`}
      >
        {isSuccess ? <CheckCircle2 size={19} /> : <AlertCircle size={19} />}
      </div>

      <p className="text-sm font-semibold text-slate-800">{message}</p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="ml-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      >
        <X size={16} />
      </button>
    </div>
  );
}
