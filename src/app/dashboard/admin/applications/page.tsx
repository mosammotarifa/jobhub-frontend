"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Mail,
  MapPin,
  Search,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { getJobs } from "@/lib/job.service";
import {
  getJobApplications,
  type MyApplicationsResponse,
} from "@/lib/application.service";
import { getAdminUsers, type AdminUser } from "@/lib/admin.service";
import type { Job } from "@/types/job.types";
import { ApplicationCardSkeletonList } from "@/components/skeletons/PageSkeletons";

type AdminApplicationItem = MyApplicationsResponse["applications"][number] & {
  jobTitle: string;
  jobLocation: string;
  applicantName?: string;
  applicantEmail?: string;
  applicantImage?: string | null;
};

const statusBadgeClasses: Record<string, string> = {
  accepted: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70",
  rejected: "bg-red-50 text-red-700 ring-1 ring-red-200/70",
  reviewing: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70",
  shortlisted: "bg-purple-50 text-purple-700 ring-1 ring-purple-200/70",
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70",
};

const STATUS_TABS = [
  "all",
  "pending",
  "reviewing",
  "accepted",
  "rejected",
] as const;

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<AdminApplicationItem[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");
  const [selectedApp, setSelectedApp] = useState<AdminApplicationItem | null>(
    null,
  );

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);
        setWarning("");

        const [jobsRes, usersRes] = await Promise.allSettled([
          getJobs({ page: 1, limit: 100 }),
          getAdminUsers(),
        ]);

        const loadedJobs: Job[] =
          jobsRes.status === "fulfilled" ? (jobsRes.value.jobs ?? []) : [];
        setJobs(loadedJobs);

        const users: AdminUser[] =
          usersRes.status === "fulfilled" ? (usersRes.value.users ?? []) : [];

        const usersById: Record<string, AdminUser> = {};
        for (const user of users) {
          usersById[user.id] = user;
        }

        const appResults = await Promise.allSettled(
          loadedJobs.map(async (job) => {
            const res = await getJobApplications(job._id);
            return (res.applications ?? []).map((app) => ({
              ...app,
              jobTitle: job.title,
              jobLocation: job.location,
              applicantName: usersById[app.applicantId]?.name,
              applicantEmail: usersById[app.applicantId]?.email,
              applicantImage: usersById[app.applicantId]?.image ?? null,
            }));
          }),
        );

        const fulfilledCount = appResults.filter(
          (r) => r.status === "fulfilled",
        ).length;

        if (loadedJobs.length > 0 && fulfilledCount === 0) {
          setWarning(
            "Your backend API currently restricts GET /application/job/:jobId to employers only, so admin accounts cannot fetch job applications yet.",
          );
        }

        const merged = appResults
          .flatMap((result) =>
            result.status === "fulfilled" ? result.value : [],
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
        setApplications(merged);
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, []);

  const counts = useMemo(() => {
    return {
      all: applications.length,
      pending: applications.filter((a) => a.status === "pending").length,
      reviewing: applications.filter(
        (a) => a.status === "reviewing" || a.status === "shortlisted",
      ).length,
      accepted: applications.filter((a) => a.status === "accepted").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
    };
  }, [applications]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesJob =
        selectedJobId === "all" || app.jobId === selectedJobId;
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      const matchesQuery =
        !query ||
        `${app.jobTitle} ${app.jobLocation} ${app.applicantName ?? ""} ${app.applicantEmail ?? ""}`
          .toLowerCase()
          .includes(query);
      return matchesJob && matchesStatus && matchesQuery;
    });
  }, [applications, search, statusFilter, selectedJobId]);

  const summaryCards = [
    {
      label: "Total Applications",
      value: counts.all,
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending Review",
      value: counts.pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Under Review",
      value: counts.reviewing,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Accepted / Rejected",
      value: `${counts.accepted} / ${counts.rejected}`,
      icon: counts.accepted >= counts.rejected ? CheckCircle2 : XCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-800 p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-60 rounded-full border-[28px] border-white/10" />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              Admin Workspace
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              All Applications
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-blue-100/85">
              Monitor candidate submissions, inspect resumes and cover letters,
              and track hiring progress across JobHub.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/admin/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-blue-50"
            >
              <BriefcaseBusiness size={16} />
              Manage Jobs
            </Link>
            <Link
              href="/dashboard/admin/users"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Users size={16} />
              Manage Users
            </Link>
          </div>
        </div>
      </section>

      {/* Summary Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {card.label}
                </p>
                {loading ? (
                  <div className="mt-2 h-8 w-14 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <p className="mt-1.5 text-2xl font-bold text-slate-900">
                    {card.value}
                  </p>
                )}
              </div>
              <div className={`rounded-xl p-3 ${card.color}`}>
                <Icon size={21} />
              </div>
            </div>
          );
        })}
      </section>

      {/* Search & Filters */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="relative lg:col-span-2">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title, location, applicant name, or email..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            aria-label="Filter by job"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All Jobs ({jobs.length})</option>
            {jobs.map((job) => (
              <option key={job._id} value={job._id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
                  statusFilter === status
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>{status}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    statusFilter === status
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {counts[status]}
                </span>
              </button>
            ))}
          </div>

          {!loading && (
            <span className="text-xs font-medium text-slate-500">
              Showing {filtered.length} of {applications.length}
            </span>
          )}
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <ApplicationCardSkeletonList count={3} />
      ) : warning && applications.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle size={22} />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-amber-950">
                Admin Applications Access Required on Backend
              </h2>
              <p className="text-sm leading-6 text-amber-900">{warning}</p>
              <p className="text-xs leading-5 text-amber-800">
                To display applications here, allow{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  admin
                </code>{" "}
                role access on{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  GET /application/job/:jobId
                </code>{" "}
                in your Express backend.
              </p>
            </div>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <BriefcaseBusiness size={36} className="mx-auto text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No applications found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Applications matching your current filters will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((app) => {
            const displayName = app.applicantName ?? "Jobseeker";
            return (
              <article
                key={app._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3.5">
                      {app.applicantImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={app.applicantImage}
                          alt={displayName}
                          className="size-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                        />
                      ) : (
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-bold text-blue-600">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h2 className="truncate text-base font-bold text-slate-900">
                          {app.applicantName ?? app.applicantId}
                        </h2>
                        {app.applicantEmail && (
                          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                            <Mail size={12} className="shrink-0" />
                            <span className="truncate">
                              {app.applicantEmail}
                            </span>
                          </p>
                        )}
                      </div>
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

                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <Link
                      href={`/jobs/${app.jobId}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-slate-900 hover:text-blue-600"
                    >
                      {app.jobTitle}
                      <ArrowUpRight size={14} className="text-blue-600" />
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} className="text-slate-400" />
                        {app.jobLocation}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={13} className="text-slate-400" />
                        {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {app.coverLetter && (
                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
                      {app.coverLetter}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Eye size={14} />
                    View Details
                  </button>

                  <a
                    href={app.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Open Resume
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Application Detail Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-xs"
          onClick={() => setSelectedApp(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    statusBadgeClasses[selectedApp.status] ??
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {selectedApp.status}
                </span>
                <h2 className="mt-3 text-xl font-bold text-slate-900">
                  {selectedApp.applicantName ?? selectedApp.applicantId}
                </h2>
                {selectedApp.applicantEmail && (
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedApp.applicantEmail}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close application details"
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 grid gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Applied Job
                </p>
                <Link
                  href={`/jobs/${selectedApp.jobId}`}
                  className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:underline"
                >
                  {selectedApp.jobTitle}
                  <ArrowUpRight size={14} />
                </Link>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Submitted On
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {new Date(selectedApp.createdAt).toLocaleDateString()} •{" "}
                  {selectedApp.jobLocation}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold text-slate-900">Cover Letter</h3>
              <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                {selectedApp.coverLetter || "No cover letter provided."}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
              <a
                href={selectedApp.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Open Resume
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
