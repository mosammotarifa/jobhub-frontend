"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/role-routes";
import { clearPendingSocialAuth, showToast } from "@/lib/toast";

interface ProfileDropdownProps {
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role?: string | null;
}

const ProfileDropdown = ({
  name,
  email,
  image,
  phone,
  role,
}: ProfileDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const handleSignOut = async () => {
    clearPendingSocialAuth();
    await authClient.signOut();
    setIsOpen(false);
    showToast("Signed out successfully. See you soon!", "success");
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <div className="relative">
      {/* Profile Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full p-1 transition hover:bg-gray-100"
        aria-expanded={isOpen}
        aria-label="Open profile menu"
      >
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
            {name.charAt(0).toUpperCase()}
          </div>
        )}

        <ChevronDown
          size={16}
          className={`text-gray-500 transition ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-3 w-64 rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
          <div className="border-b border-gray-100 px-3 pb-3">
            <p className="font-semibold text-gray-900">{name}</p>
            <p className="truncate text-sm text-gray-500">{email}</p>
          </div>
          <div className="border-b border-gray-100 px-3 py-3">
            <p className="text-xs text-gray-500">Phone Number</p>
            <p className="text-sm font-medium text-gray-800">
              {phone || "Not provided"}
            </p>

            <p className="mt-3 text-xs text-gray-500">Account Type</p>
            <p className="text-sm font-medium capitalize text-gray-800">
              {role || "Not specified"}
            </p>
          </div>
          <div className="space-y-1 py-2">
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <UserRound size={18} />
              My Profile
            </Link>

            <Link
              href={getDashboardPath(role)}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>

          </div>

          <div className="border-t border-gray-100 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
