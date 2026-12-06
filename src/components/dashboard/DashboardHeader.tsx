
"use client";

import { Menu, Bell } from "lucide-react";

interface DashboardHeaderProps {
  onMenuClick: () => void;
  role: string;
}

export default function DashboardHeader({
  onMenuClick,
  role,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        <div>
          <p className="text-xs font-medium capitalize text-slate-400">
            JobHub / {role}
          </p>
          <h1 className="text-lg font-bold text-slate-900">
            Dashboard
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={21} />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
          J
        </div>
      </div>
    </header>
  );
}
