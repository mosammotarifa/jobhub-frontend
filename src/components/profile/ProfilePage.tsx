"use client";

import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import {
  UserRound,
  Mail,
  Phone,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";
import EditProfileModal from "./EditProfileModel";
import Toast from "@/components/shared/Toast";
import Link from "next/link";
import { ProfileSkeleton } from "@/components/skeletons/PageSkeletons";
const ProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const { data: session, isPending } = useSession();
  // const user = session.user;

  if (isPending) {
    return <ProfileSkeleton />;
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <UserRound className="mx-auto mb-4 text-gray-400" size={40} />
          <h2 className="text-xl font-bold text-gray-900">Sign in required</h2>
          <p className="mt-2 text-sm text-gray-500">
            Please sign in to view your profile.
          </p>
          <Link
            href="/sign-in?callbackUrl=%2Fprofile"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const user = session.user;
  const role = user.role || "jobseeker";

  const roleConfig: Record<
    string,
    { title: string; dashboard: string; description: string }
  > = {
    jobseeker: {
      title: "Jobseeker Account",
      dashboard: "/dashboard/jobseeker",
      description: "Manage your job search and applications.",
    },
    employer: {
      title: "Employer Account",
      dashboard: "/dashboard/employer",
      description: "Manage your company and job postings.",
    },
    admin: {
      title: "Administrator Account",
      dashboard: "/dashboard/admin",
      description: "Manage and oversee the JobHub platform.",
    },
  };

  const account = roleConfig[role] || roleConfig.jobseeker;
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              {account.title}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              My Profile
            </h1>
            <p className="mt-2 text-sm text-gray-500">{account.description}</p>
          </div>

          <Link
            href={account.dashboard}
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Go to Dashboard
          </Link>
        </div>

        {/* Profile Card */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          {/* Cover */}
          <div className="h-36 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 sm:h-48" />

          {/* Profile Header */}
          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-14 flex flex-col items-center gap-5 sm:-mt-16 sm:flex-row sm:items-end">
              {/* Avatar */}
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-28 w-28 rounded-2xl border-4 border-white bg-white object-cover shadow-md sm:h-32 sm:w-32"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-4xl font-bold text-blue-600 shadow-md sm:h-32 sm:w-32">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex-1 pb-1 text-center sm:text-left">
                <h2 className="text-2xl font-bold text-gray-900">
                  {user.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">{user.email}</p>
              </div>

              <div className="pb-1">
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold capitalize text-blue-700">
                  <ShieldCheck size={16} />
                  {account.title}
                </span>
              </div>
            </div>

            <div className="mt-10 border-t border-gray-100 pt-8">
              {/* Section Heading */}
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Personal Information
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Your registered account information.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  Edit Profile
                </button>
              </div>

              {/* Information Grid */}
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Name */}
                <div className="rounded-xl border border-gray-100 bg-slate-50 p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                      <UserRound size={19} />
                    </div>
                    <span className="text-sm font-medium text-gray-500">
                      Full Name
                    </span>
                  </div>
                  <p className="font-semibold text-gray-900">{user.name}</p>
                </div>

                {/* Email */}
                <div className="rounded-xl border border-gray-100 bg-slate-50 p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                      <Mail size={19} />
                    </div>
                    <span className="text-sm font-medium text-gray-500">
                      Email Address
                    </span>
                  </div>
                  <p className="break-all font-semibold text-gray-900">
                    {user.email}
                  </p>
                </div>

                {/* Phone */}
                <div className="rounded-xl border border-gray-100 bg-slate-50 p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                      <Phone size={19} />
                    </div>
                    <span className="text-sm font-medium text-gray-500">
                      Phone Number
                    </span>
                  </div>
                  <p className="font-semibold text-gray-900">
                    {user.phone || "Not provided"}
                  </p>
                </div>

                {/* Role */}
                <div className="rounded-xl border border-gray-100 bg-slate-50 p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                      <BriefcaseBusiness size={19} />
                    </div>
                    <span className="text-sm font-medium text-gray-500">
                      Account Type
                    </span>
                  </div>
                  <p className="font-semibold capitalize text-gray-900">
                    {user.role || "Jobseeker"}
                  </p>
                </div>
              </div>
            </div>

            {/* Account Status */}
            <div className="mt-8 flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
              <ShieldCheck className="shrink-0 text-green-600" size={21} />
              <div>
                <p className="text-sm font-semibold text-green-800">
                  Account Information
                </p>
                <p className="mt-1 text-xs text-green-700">
                  Your profile information is loaded from your JobHub account.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <EditProfileModal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        onSuccess={(message) => setToastMessage(message)}
      />
      <Toast message={toastMessage} onClose={() => setToastMessage("")} />
    </main>
  );
};

export default ProfilePage;
