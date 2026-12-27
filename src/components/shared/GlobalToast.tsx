"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import Toast from "@/components/shared/Toast";
import {
  clearPendingSocialAuth,
  consumePendingSocialAuth,
  consumeStoredToast,
  TOAST_EVENT,
  type ToastPayload,
} from "@/lib/toast";

export default function GlobalToast() {
  const { data: session, isPending } = useSession();
  const [toast, setToast] = useState<ToastPayload | null>(null);

  useEffect(() => {
    const handleToastEvent = (event: Event) => {
      const customEvent = event as CustomEvent<ToastPayload>;
      if (customEvent.detail?.message) {
        // Clear stored copy so full-page refresh doesn't replay it.
        consumeStoredToast();
        setToast(customEvent.detail);
      }
    };

    window.addEventListener(TOAST_EVENT, handleToastEvent);

    const timer = window.setTimeout(() => {
      const stored = consumeStoredToast();
      if (stored) {
        setToast(stored);
      }
    }, 0);

    return () => {
      window.removeEventListener(TOAST_EVENT, handleToastEvent);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (isPending) return;

    const timer = window.setTimeout(() => {
      if (!session?.user) {
        clearPendingSocialAuth();
        return;
      }

      const intent = consumePendingSocialAuth();
      if (!intent) return;

      const userName = session.user.name?.trim();
      const message =
        intent === "sign-up"
          ? userName
            ? `Successfully signed up! Welcome, ${userName}!`
            : "Successfully signed up! Welcome to JobHub!"
          : userName
            ? `Welcome back, ${userName}!`
            : "Welcome back!";

      setToast({ message, type: "success" });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session?.user]);

  return (
    <Toast
      message={toast?.message ?? ""}
      type={toast?.type ?? "success"}
      onClose={() => setToast(null)}
    />
  );
}
