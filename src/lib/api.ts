
const SERVER_API_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ""
).replace(/\/+$/, "");

function getApiBaseUrl(): string {
  return typeof window === "undefined" ? SERVER_API_URL : "/api/backend";
}

function formatValidationDetails(data: Record<string, unknown>): string {
  const candidate =
    data.errors ?? data.errorSources ?? data.issues ?? data.details;

  if (!candidate) return "";

  if (Array.isArray(candidate)) {
    const parts = candidate
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          const record = item as Record<string, unknown>;
          const path = Array.isArray(record.path)
            ? record.path.join(".")
            : typeof record.path === "string"
              ? record.path
              : typeof record.field === "string"
                ? record.field
                : "";
          const msg =
            typeof record.message === "string" ? record.message : "";
          if (path && msg) return `${path}: ${msg}`;
          return msg || path;
        }
        return "";
      })
      .filter(Boolean);
    return parts.join("; ");
  }

  if (typeof candidate === "object") {
    const parts = Object.entries(candidate as Record<string, unknown>)
      .map(([field, value]) => {
        if (Array.isArray(value)) {
          return `${field}: ${value.join(", ")}`;
        }
        if (typeof value === "string") {
          return `${field}: ${value}`;
        }
        return "";
      })
      .filter(Boolean);
    return parts.join("; ");
  }

  return "";
}

export const api = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await response.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const baseMessage =
      typeof data?.message === "string" && data.message
        ? data.message
        : "Something went wrong";
    const details =
      data && typeof data === "object"
        ? formatValidationDetails(data as Record<string, unknown>)
        : "";
    throw new Error(details ? `${baseMessage}: ${details}` : baseMessage);
  }

  return data as T;
};
