"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { getEmployerJobs } from "@/lib/job.service";
import { getJobApplications } from "@/lib/application.service";
import {
  BriefcaseBusiness,
  Users,
  Building2,
  Plus,
  ArrowUpRight,
  FileText,
  Clock,
  CheckCircle2,
  Eye,
} from "lucide-react";

const statItems = [
  {
    title: "Active Jobs",
    key: "activeJobs",
    description: "Currently published",
    icon: BriefcaseBusiness,
    color: "bg-blue-50 text-blue-600",
    href: "/dashboard/employer/jobs",
  },
  {
    title: "Total Applications",
    key: "totalApplications",
    description: "Across all job postings",
    icon: FileText,
    color: "bg-purple-50 text-purple-600",
    href: "/dashboard/employer/applications",
  },
  {
    title: "Pending Reviews",
    key: "pendingReviews",
    description: "Waiting for your review",
    icon: Clock,
    color: "bg-amber-50 text-amber-600",
    href: "/dashboard/employer/applications",
  },
  {
    title: "Shortlisted",
    key: "shortlisted",
    description: "Potential candidates",
    icon: CheckCircle2,
    color: "bg-emerald-50 text-emerald-600",
    href: "/dashboard/employer/applications",
  },
];

const activities = [
  {
    name: "New applications received",
    description: "Review your latest candidates",
    time: "Manage applications",
    icon: Users,
    href: "/dashboard/employer/applications",
  },
  {
    name: "Manage your job postings",
    description: "Update or publish job opportunities",
    time: "View all jobs",
    icon: BriefcaseBusiness,
    href: "/dashboard/employer/jobs",
  },
];

export default function EmployerDashboard() {
  const { data: session, isPending: isSessionPending } = useSession();
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalApplications: 0,
    pendingReviews: 0,
    shortlisted: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isSessionPending) return;

    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError("");
        const { jobs, activeJobs } = await getEmployerJobs(session?.user?.id);

        const validJobs = jobs.filter((job) => Boolean(job?._id));
        const applicationResults = await Promise.allSettled(
          validJobs.map((job) => getJobApplications(job._id)),
        );

        const applications = applicationResults.flatMap((result) =>
          result.status === "fulfilled" ? (result.value.applications ?? []) : [],
        );

        setStats({
          activeJobs,
          totalApplications: applications.length,
          pendingReviews: applications.filter(
            (application) => application.status === "pending",
          ).length,
          shortlisted: applications.filter(
            (application) =>
              application.status === "reviewing" ||
              application.status === "shortlisted",
          ).length,
        });
      } catch (err) {
        console.error("Failed to load employer dashboard:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load employer dashboard.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [isSessionPending, session?.user?.id]);
  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            EMPLOYER WORKSPACE
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome to your dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your hiring activities and find the right talent.
          </p>
        </div>

        <Link
          href="/dashboard/employer/post-job"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Post a Job
        </Link>
      </section>

      {/* Statistics */}
      <section>
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">Hiring Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            A summary of your recruitment activities.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statItems.map((stat) => {
            const Icon = stat.icon;
            const value = stats[stat.key as keyof typeof stats];

            return (
              <Link
                key={stat.title}
                href={stat.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={22} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                  />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                {isLoading ? (
                  <div className="mt-2 h-8 w-14 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <h3 className="mt-1 text-3xl font-bold text-slate-900">
                    {value}
                  </h3>
                )}

                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Main Content */}
      <section className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Hiring Activities
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Quickly access your recruitment management tools.
            </p>
          </div>

          {activities.map((activity) => {
            const Icon = activity.icon;

            return (
              <Link
                key={activity.name}
                href={activity.href}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Icon size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900">
                    {activity.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {activity.description}
                  </p>
                </div>

                <span className="hidden items-center gap-1 text-sm font-semibold text-blue-600 sm:flex">
                  {activity.time}
                  <ArrowUpRight
                    size={16}
                    className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="mb-5 text-lg font-bold text-slate-900">
            Quick Actions
          </h2>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <Link
              href="/dashboard/employer/post-job"
              className="flex items-center gap-3 rounded-xl bg-blue-600 p-4 text-white transition hover:bg-blue-700"
            >
              <Plus size={20} />
              <span className="text-sm font-semibold">Create a Job Post</span>
            </Link>

            <Link
              href="/dashboard/employer/applications"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-slate-700 transition hover:bg-slate-50"
            >
              <Users size={20} />
              <span className="text-sm font-semibold">Review Applications</span>
            </Link>

            <Link
              href="/dashboard/employer/company"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-slate-700 transition hover:bg-slate-50"
            >
              <Building2 size={20} />
              <span className="text-sm font-semibold">Manage Company</span>
            </Link>

            <Link
              href="/dashboard/employer/jobs"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-slate-700 transition hover:bg-slate-50"
            >
              <Eye size={20} />
              <span className="text-sm font-semibold">View My Jobs</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
