import type { ReactNode } from "react";
import RequireRole from "@/components/auth/RequireRole";

export default function JobseekerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireRole allowedRoles={["jobseeker"]}>
      <div className="min-h-full">{children}</div>
    </RequireRole>
  );
}
