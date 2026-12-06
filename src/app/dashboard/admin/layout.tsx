import type { ReactNode } from "react";
import RequireRole from "@/components/auth/RequireRole";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole allowedRoles={["admin"]}>
      <div className="min-w-0">{children}</div>
    </RequireRole>
  );
}
