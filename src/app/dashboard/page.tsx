"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath, normalizeRole } from "@/lib/role-routes";
import { DashboardOverviewSkeleton } from "@/components/skeletons/PageSkeletons";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/sign-in?callbackUrl=%2Fdashboard");
      return;
    }

    const role = normalizeRole(session.user.role);
    router.replace(getDashboardPath(role));
  }, [isPending, session?.user, router]);

  return <DashboardOverviewSkeleton />;
}
