"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { clearPendingSocialAuth, showToast } from "@/lib/toast";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Bookmark,
  Building2,
  Users,
  Settings,
  LogOut,
  PlusCircle,
  Search,
  Layers,
  X,
} from "lucide-react";

interface DashboardSidebarProps {
  role: "jobseeker" | "employer" | "admin";
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = {
  jobseeker: [
    { label: "Overview", href: "/dashboard/jobseeker", icon: LayoutDashboard },
    { label: "Find Jobs", href: "/dashboard/jobseeker/jobs", icon: Search },
    {
      label: "My Applications",
      href: "/dashboard/jobseeker/applications",
      icon: FileText,
    },
    {
      label: "Saved Jobs",
      href: "/dashboard/jobseeker/saved-jobs",
      icon: Bookmark,
    },
  ],
  employer: [
    { label: "Overview", href: "/dashboard/employer", icon: LayoutDashboard },
    { label: "My Jobs", href: "/dashboard/employer/jobs", icon: BriefcaseBusiness },
    { label: "Post a Job", href: "/dashboard/employer/post-job", icon: PlusCircle },
    {
      label: "Applications",
      href: "/dashboard/employer/applications",
      icon: FileText,
    },
    { label: "Company Profile", href: "/dashboard/employer/company", icon: Building2 },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Jobs", href: "/dashboard/admin/jobs", icon: BriefcaseBusiness },
    { label: "Applications", href: "/dashboard/admin/applications", icon: FileText },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Companies", href: "/dashboard/admin/companies", icon: Building2 },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Layers },
  ],
};

const roleLabels = {
  jobseeker: "Job Seeker",
  employer: "Employer",
  admin: "Administrator",
};

export default function DashboardSidebar({
  role,
  isOpen,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    clearPendingSocialAuth();
    await authClient.signOut();
    onClose();
    showToast("Signed out successfully. See you soon!", "success");
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <Link
            href="/"
            className="text-2xl font-extrabold tracking-tight text-blue-600"
          >
            JobHub<span className="text-slate-900">.</span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-6 py-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Workspace
          </p>
          <p className="mt-2 text-sm font-bold text-slate-800">
            {roleLabels[role]}
          </p>
        </div>

        <nav className="flex-1 space-y-1.5 px-4">
          {menuItems[role].map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard/jobseeker" &&
                item.href !== "/dashboard/employer" &&
                item.href !== "/dashboard/admin" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                }`}
              >
                <Icon size={19} />
                {item.label}
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <Link
            href="/profile"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <Settings size={19} />
            Profile Settings
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
