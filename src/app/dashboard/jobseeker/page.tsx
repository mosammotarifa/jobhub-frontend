"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  getMyApplications,
  type MyApplicationsResponse,
} from "@/lib/application.service";
import { getSavedJobs } from "@/lib/saved-job.service";
import { getJobs } from "@/lib/job.service";
import type { Job } from "@/types/job.types";

const statusBadgeClasses: Record<string, string> = {
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  reviewing: "bg-blue-50 text-blue-700",
  pending: "bg-amber-50 text-amber-700",
};

export default function JobseekerDashboard() {
  const { data: session } = useSession();

  const [applications, setApplications] = useState<
    MyApplicationsResponse["applications"]
  >([]);
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [jobsById, setJobsById] = useState<Record<string, Job>>({});
  const [totalSavedJobs, setTotalSavedJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setWarning("");

        const [applicationsResult, savedJobsResult, jobsResult] =
          await Promise.allSettled([
            getMyApplications(),
            getSavedJobs(),
            getJobs({ page: 1, limit: 100 }),
          ]);

        const warnings: string[] = [];

        if (applicationsResult.status === "fulfilled") {
          setApplications(applicationsResult.value.applications ?? []);
        } else {
          warnings.push("applications");
        }

        if (savedJobsResult.status === "fulfilled") {
          const jobs = savedJobsResult.value.savedJobs ?? [];
          setSavedJobs(jobs);
          setTotalSavedJobs(savedJobsResult.value.totalSavedJobs ?? jobs.length);
        } else {
          warnings.push("saved jobs");
        }

        if (jobsResult.status === "fulfilled") {
          const map: Record<string, Job> = {};
          for (const job of jobsResult.value.jobs ?? []) {
            map[job._id] = job;
          }
          setJobsById(map);
        }

        if (warnings.length > 0) {
          setWarning(
            `Some dashboard data (${warnings.join(", ")}) could not be loaded right now.`,
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const pendingCount = applications.filter(
    (app) => app.status === "pending",
  ).length;
  const acceptedCount = applications.filter(
    (app) => app.status === "accepted",
  ).length;
  const rejectedCount = applications.filter(
    (app) => app.status === "rejected",
  ).length;

  const cards = [
    {
      title: "Total Applications",
      value: applications.length,
      description: "Submitted so far",
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
      href: "/dashboard/jobseeker/applications",
    },
    {
      title: "Pending Review",
      value: pendingCount,
      description: "Awaiting response",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      href: "/dashboard/jobseeker/applications",
    },
    {
      title: "Accepted",
      value: acceptedCount,
      description: "Offers & approvals",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      href: "/dashboard/jobseeker/applications",
    },
    {
      title: "Rejected",
      value: rejectedCount,
      description: "Closed applications",
      icon: XCircle,
      color: "bg-red-50 text-red-600",
      href: "/dashboard/jobseeker/applications",
    },
    {
      title: "Saved Jobs",
      value: totalSavedJobs,
      description: "Bookmarked roles",
      icon: Bookmark,
      color: "bg-purple-50 text-purple-600",
      href: "/dashboard/jobseeker/saved-jobs",
    },
  ];

  const firstName = session?.user?.name?.split(" ")[0];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-800 to-sky-600 p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border-[28px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 size-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wider text-sky-100">
              <Sparkles size={14} />
              JOBSEEKER WORKSPACE
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              {firstName ? `Welcome back, ${firstName}!` : "Welcome back!"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-blue-100/85 sm:text-base">
              Track your job applications, revisit bookmarked opportunities, and
              discover your next career move.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/jobseeker/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-950 shadow-sm transition hover:bg-blue-50"
            >
              <Search size={17} />
              Browse Jobs
            </Link>
            <Link
              href="/dashboard/jobseeker/saved-jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Bookmark size={17} />
              Saved Jobs
            </Link>
          </div>
        </div>
      </section>

      {warning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {warning}
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Application Summary
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            A quick overview of your job search activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-2.5 ${card.color}`}>
                    <Icon size={20} />
                  </div>
                  <ArrowUpRight
                    size={17}
                    className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                  />
                </div>

                <p className="mt-4 text-sm font-medium text-slate-500">
                  {card.title}
                </p>
                {loading ? (
                  <div className="mt-2 h-8 w-14 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {card.value}
                  </p>
                )}
                <p className="mt-1.5 text-xs text-slate-400">
                  {card.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Activity Previews */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Recent Applications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Recent Applications
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Latest roles you applied for.
              </p>
            </div>
            <Link
              href="/dashboard/jobseeker/applications"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-20 rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : applications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
              <p className="text-sm font-medium text-slate-600">
                No applications submitted yet.
              </p>
              <Link
                href="/dashboard/jobseeker/jobs"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Explore open roles
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.slice(0, 4).map((app) => (
                <div
                  key={app._id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-blue-100 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/jobseeker/jobs/${app.jobId}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {jobsById[app.jobId]?.title ??
                        `Job Application #${app._id.slice(-6)}`}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">
                      Applied on{" "}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusBadgeClasses[app.status] ??
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Jobs Preview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Saved Jobs</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Opportunities you bookmarked for later.
              </p>
            </div>
            <Link
              href="/dashboard/jobseeker/saved-jobs"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-20 rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : savedJobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
              <p className="text-sm font-medium text-slate-600">
                No saved jobs yet.
              </p>
              <Link
                href="/dashboard/jobseeker/jobs"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Browse jobs to bookmark
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {savedJobs.slice(0, 4).map((job) => (
                <Link
                  key={job._id}
                  href={`/dashboard/jobseeker/jobs/${job._id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-blue-200 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {job.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin size={12} className="text-slate-400" />
                      {job.location}
                      <span>•</span>
                      <span className="font-medium text-slate-700">
                        ৳{job.salary.min.toLocaleString("en-BD")}–৳
                        {job.salary.max.toLocaleString("en-BD")}
                      </span>
                    </p>
                  </div>

                  <ArrowUpRight size={17} className="shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900">Quick Actions</h2>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Search size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Find Your Next Job</h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  Explore open roles filtered by category, salary, and location.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/jobseeker/jobs"
              className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Browse Jobs <ArrowRight size={16} />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <BriefcaseBusiness size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  Track Your Applications
                </h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  Check status updates and review your submitted cover letters.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/jobseeker/applications"
              className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Applications <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
