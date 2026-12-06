export type UserRole = "jobseeker" | "employer" | "admin";

export function normalizeRole(role: string | null | undefined): UserRole {
  const normalized = role?.trim().toLowerCase();
  if (normalized === "admin" || normalized === "employer") {
    return normalized;
  }
  return "jobseeker";
}

export function getDashboardPath(role: string | null | undefined): string {
  switch (role?.trim().toLowerCase()) {
    case "admin":
      return "/dashboard/admin";
    case "employer":
      return "/dashboard/employer";
    case "jobseeker":
      return "/dashboard/jobseeker";
    default:
      return "/";
  }
}

export function getSafeCallbackUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  return trimmed;
}

export function isCallbackAllowedForRole(
  callbackUrl: string,
  role: UserRole,
): boolean {
  const path = callbackUrl.split("?")[0];

  if (path.startsWith("/dashboard/admin")) {
    return role === "admin";
  }
  if (path.startsWith("/dashboard/employer")) {
    return role === "employer";
  }
  if (path.startsWith("/dashboard/jobseeker")) {
    return role === "jobseeker";
  }
  if (path.startsWith("/jobs/") && path.endsWith("/apply")) {
    return role === "jobseeker";
  }

  return true;
}
