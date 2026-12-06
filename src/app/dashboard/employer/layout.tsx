import type { ReactNode } from "react";
import RequireRole from "@/components/auth/RequireRole";

export default function EmployerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireRole allowedRoles={["employer"]}>
      <div className="min-h-full">{children}</div>
    </RequireRole>
  );
}
