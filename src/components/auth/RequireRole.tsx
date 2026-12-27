"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import {
  getDashboardPath,
  normalizeRole,
  type UserRole,
} from "@/lib/role-routes";
import { DashboardOverviewSkeleton } from "@/components/skeletons/PageSkeletons";

interface RequireRoleProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
  fallback?: ReactNode;
}

export default function RequireRole({
  children,
  allowedRoles,
  fallback,
}: RequireRoleProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();

  const isAuthenticated = Boolean(session?.user);
  const userRole = isAuthenticated ? normalizeRole(session?.user?.role) : null;
  const isAuthorized =
    isAuthenticated &&
    (!allowedRoles || (userRole !== null && allowedRoles.includes(userRole)));

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    if (!isAuthenticated) {
      authClient
        .getSession()
        .then(async (res) => {
          if (cancelled) return;
          if (res?.data?.user) {
            await refetch();
            return;
          }
          const callbackUrl = pathname
            ? `?callbackUrl=${encodeURIComponent(pathname)}`
            : "";
          router.replace(`/sign-in${callbackUrl}`);
        })
        .catch(() => {
          if (cancelled) return;
          const callbackUrl = pathname
            ? `?callbackUrl=${encodeURIComponent(pathname)}`
            : "";
          router.replace(`/sign-in${callbackUrl}`);
        });

      return () => {
        cancelled = true;
      };
    }

    if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
      router.replace(getDashboardPath(userRole));
    }

    return () => {
      cancelled = true;
    };
  }, [
    isPending,
    isAuthenticated,
    allowedRoles,
    userRole,
    pathname,
    router,
    refetch,
  ]);

  if (isPending || !isAuthorized) {
    return <>{fallback ?? <DashboardOverviewSkeleton />}</>;
  }

  return <>{children}</>;
}
