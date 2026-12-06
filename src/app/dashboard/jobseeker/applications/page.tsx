"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  Search,
} from "lucide-react";
import {
  getMyApplications,
  type MyApplicationsResponse,
} from "@/lib/application.service";
import { getJobs } from "@/lib/job.service";
import { ApplicationCardSkeletonList } from "@/components/skeletons/PageSkeletons";

const STATUS_FILTERS = [
  "all",
  "pending",
  "reviewing",
  "accepted",
  "rejected",
] as const;

const statusBadgeClasses: Record<string, string> = {
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  reviewing: "bg-blue-50 text-blue-700",
  pending: "bg-amber-50 text-amber-700",
};

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<
    MyApplicationsResponse["applications"]
  >([]);
  const [jobsById, setJobsById] = useState<
    Record<string, { title: string; location: string; categoryName: string }>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");
        const [appsRes, jobsRes] = await Promise.allSettled([
          getMyApplications(),
          getJobs({ page: 1, limit: 100 }),
        ]);

        if (appsRes.status === "rejected") {
          throw appsRes.reason;
        }

        setApplications(appsRes.value.applications ?? []);

        if (jobsRes.status === "fulfilled") {
          const map: Record<
            string,
            { title: string; location: string; categoryName: string }
          > = {};
          for (const job of jobsRes.value.jobs ?? []) {
            map[job._id] = {
              title: job.title,
              location: job.location,
              categoryName: job.categoryName,
            };
          }
          setJobsById(map);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load applications.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const counts = useMemo(() => {
    return {
      all: applications.length,
      pending: applications.filter((a) => a.status === "pending").length,
      reviewing: applications.filter((a) => a.status === "reviewing").length,
      accepted: applications.filter((a) => a.status === "accepted").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    if (statusFilter === "all") return applications;
    return applications.filter(
      (application) => application.status === statusFilter,
    );
  }, [applications, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Jobseeker Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Applications
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Keep track of your submitted applications and monitor status
            updates.
          </p>
        </div>

        <Link
          href="/dashboard/jobseeker/jobs"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Search size={17} />
          Explore More Jobs
        </Link>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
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
              <span>{status === "all" ? "All" : status}</span>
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

        <p className="text-xs font-medium text-slate-500">
          Showing {filteredApplications.length} of {applications.length}
        </p>
      </section>

      {loading ? (
        <ApplicationCardSkeletonList count={3} />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <FileText size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No applications yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            You haven&apos;t applied for any jobs yet. Explore available
            opportunities and take the next step in your career.
          </p>

          <Link
            href="/dashboard/jobseeker/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Explore Jobs
            <ArrowUpRight size={17} />
          </Link>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-800">
            No {statusFilter} applications
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Select another status filter to view your other applications.
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Show All Applications
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredApplications.map((application) => (
            <article
              key={application._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-7"
            >
              {/* Card Header */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BriefcaseBusiness size={22} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      {jobsById[application.jobId]?.title ?? "Job Application"}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {jobsById[application.jobId]
                        ? `${jobsById[application.jobId].categoryName} • ${jobsById[application.jobId].location}`
                        : `ID: ${application._id}`}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Applied on{" "}
                      {new Date(application.createdAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                    statusBadgeClasses[application.status] ??
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {application.status}
                </span>
              </div>

              <div className="my-5 border-t border-slate-100" />

              {/* Resume */}
              <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Submitted Resume
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Open the resume attached to this application.
                  </p>
                </div>

                <a
                  href={application.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <FileText size={15} />
                  View Resume
                  <ArrowUpRight size={14} />
                </a>
              </div>

              {/* Cover Letter */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Cover Letter
                </p>

                <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                  {application.coverLetter}
                </p>
              </div>

              {/* Footer */}
              <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-400">
                  Status updates are managed by the employer.
                </p>

                <Link
                  href={`/dashboard/jobseeker/jobs/${application.jobId}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  View Job
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
