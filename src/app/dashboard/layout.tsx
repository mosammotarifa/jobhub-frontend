
"use client";

import { ReactNode, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import RequireRole from "@/components/auth/RequireRole";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/role-routes";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pathRole = pathname.includes("/admin")
    ? "admin"
    : pathname.includes("/employer")
      ? "employer"
      : "jobseeker";

  const role = session?.user ? normalizeRole(session.user.role) : pathRole;

  return (
    <div className="flex min-h-[calc(100vh-140px)] bg-slate-50">
      <DashboardSidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open dashboard menu"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Menu size={18} />
            Menu
          </button>

          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {role} workspace
          </span>
        </div>

        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-7xl">
            <RequireRole>{children}</RequireRole>
          </div>
        </main>
      </div>
    </div>
  );
}
