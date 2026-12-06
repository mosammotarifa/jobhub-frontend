"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  Mail,
  Search,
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
};

const statusBadgeClasses: Record<string, string> = {
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  reviewing: "bg-blue-50 text-blue-700",
  shortlisted: "bg-purple-50 text-purple-700",
  pending: "bg-amber-50 text-amber-700",
};

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<AdminApplicationItem[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);
        setWarning("");

        const [jobsRes, usersRes] = await Promise.allSettled([
          getJobs({ page: 1, limit: 100 }),
          getAdminUsers(),
        ]);

        const jobs: Job[] =
          jobsRes.status === "fulfilled" ? (jobsRes.value.jobs ?? []) : [];
        const users: AdminUser[] =
          usersRes.status === "fulfilled" ? (usersRes.value.users ?? []) : [];

        const usersById: Record<string, AdminUser> = {};
        for (const user of users) {
          usersById[user.id] = user;
        }

        const appResults = await Promise.allSettled(
          jobs.map(async (job) => {
            const res = await getJobApplications(job._id);
            return (res.applications ?? []).map((app) => ({
              ...app,
              jobTitle: job.title,
              jobLocation: job.location,
              applicantName: usersById[app.applicantId]?.name,
              applicantEmail: usersById[app.applicantId]?.email,
            }));
          }),
        );

        const fulfilledCount = appResults.filter(
          (r) => r.status === "fulfilled",
        ).length;

        if (jobs.length > 0 && fulfilledCount === 0) {
          setWarning(
            "Your backend API did not return applications for admin role on /application/job/:jobId. Expose an admin applications endpoint on your backend to view all applications here.",
          );
        }

        const merged = appResults.flatMap((result) =>
          result.status === "fulfilled" ? result.value : [],
        );
        setApplications(merged);
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      const matchesQuery =
        !query ||
        `${app.jobTitle} ${app.applicantName ?? ""} ${app.applicantEmail ?? ""}`
          .toLowerCase()
          .includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [applications, search, statusFilter]);

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Admin Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            All Applications
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor candidate applications submitted across job postings on
            JobHub.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-5 py-3">
          <FileText size={20} className="text-blue-600" />
          <div className="text-sm">
            <span className="font-bold text-slate-900">
              {applications.length}
            </span>{" "}
            <span className="text-slate-500">applications</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title, applicant name, or email..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "reviewing", "accepted", "rejected"] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
                  statusFilter === status
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {status}
              </button>
            ),
          )}
        </div>
      </section>

      {warning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {warning}
        </div>
      )}

      {loading ? (
        <ApplicationCardSkeletonList count={3} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <BriefcaseBusiness size={36} className="mx-auto text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No applications found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Applications matching your filters will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <article
              key={app._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <Link
                    href={`/jobs/${app.jobId}`}
                    className="text-lg font-bold text-slate-900 hover:text-blue-600"
                  >
                    {app.jobTitle}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    Applicant:{" "}
                    <span className="font-semibold text-slate-700">
                      {app.applicantName ?? app.applicantId}
                    </span>
                    {app.applicantEmail && (
                      <span className="ml-2 inline-flex items-center gap-1">
                        <Mail size={12} />
                        {app.applicantEmail}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Applied on {new Date(app.createdAt).toLocaleDateString()} •{" "}
                    {app.jobLocation}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={app.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                  >
                    Resume
                    <ArrowUpRight size={14} />
                  </a>

                  <span
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                      statusBadgeClasses[app.status] ??
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
