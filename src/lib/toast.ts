export type ToastType = "success" | "error";

export interface ToastPayload {
  message: string;
  type: ToastType;
}

export const TOAST_EVENT = "jobhub:toast";
const TOAST_STORAGE_KEY = "jobhub:pending_toast";
const PENDING_SOCIAL_AUTH_KEY = "jobhub:pending_social_auth";

export type SocialAuthIntent = "sign-in" | "sign-up";

export function showToast(message: string, type: ToastType = "success") {
  if (typeof window === "undefined") return;

  const payload: ToastPayload = { message, type };

  try {
    window.sessionStorage.setItem(TOAST_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors in restricted environments.
  }

  window.dispatchEvent(new CustomEvent<ToastPayload>(TOAST_EVENT, { detail: payload }));
}

export function consumeStoredToast(): ToastPayload | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(TOAST_STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(TOAST_STORAGE_KEY);
    const parsed = JSON.parse(raw) as Partial<ToastPayload>;
    if (typeof parsed.message === "string" && parsed.message) {
      return {
        message: parsed.message,
        type: parsed.type === "error" ? "error" : "success",
      };
    }
  } catch {
    // Ignore malformed storage values.
  }

  return null;
}

export function setPendingSocialAuth(intent: SocialAuthIntent) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PENDING_SOCIAL_AUTH_KEY, intent);
  } catch {
    // Ignore storage errors.
  }
}

export function consumePendingSocialAuth(): SocialAuthIntent | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.sessionStorage.getItem(PENDING_SOCIAL_AUTH_KEY);
    window.sessionStorage.removeItem(PENDING_SOCIAL_AUTH_KEY);
    if (value === "sign-in" || value === "sign-up") {
      return value;
    }
  } catch {
    // Ignore storage errors.
  }
  return null;
}

export function clearPendingSocialAuth() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PENDING_SOCIAL_AUTH_KEY);
  } catch {
    // Ignore storage errors.
  }
}
