"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  getMyApplications,
  type MyApplicationsResponse,
} from "@/lib/application.service";
import { getJobs } from "@/lib/job.service";
import { getCompanies } from "@/lib/company.service";
import type { Job } from "@/types/job.types";
import type { Company } from "@/types/company.types";
import CompanyLogo from "@/components/shared/CompanyLogo";
import Pagination from "@/components/shared/Pagination";
import { ApplicationCardSkeletonList } from "@/components/skeletons/PageSkeletons";

const STATUS_FILTERS = [
  "all",
  "pending",
  "reviewing",
  "accepted",
  "rejected",
] as const;

const APPS_PER_PAGE = 8;

const statusBadgeClasses: Record<string, string> = {
  accepted: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70",
  rejected: "bg-red-50 text-red-700 ring-1 ring-red-200/70",
  reviewing: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70",
  shortlisted: "bg-purple-50 text-purple-700 ring-1 ring-purple-200/70",
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70",
};

type ApplicationItem = MyApplicationsResponse["applications"][number];

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [jobsById, setJobsById] = useState<Record<string, Job>>({});
  const [companiesByEmployerId, setCompaniesByEmployerId] = useState<
    Record<string, Company>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");
        const [appsRes, jobsRes, companiesRes] = await Promise.allSettled([
          getMyApplications(),
          getJobs({ page: 1, limit: 100 }),
          getCompanies(),
        ]);

        if (appsRes.status === "rejected") {
          throw appsRes.reason;
        }

        const loadedApps = [...(appsRes.value.applications ?? [])].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        setApplications(loadedApps);

        if (jobsRes.status === "fulfilled") {
          const map: Record<string, Job> = {};
          for (const job of jobsRes.value.jobs ?? []) {
            map[job._id] = job;
          }
          setJobsById(map);
        }

        if (companiesRes.status === "fulfilled") {
          const cMap: Record<string, Company> = {};
          for (const company of companiesRes.value.companies ?? []) {
            if (company.employerId) {
              cMap[company.employerId] = company;
            }
          }
          setCompaniesByEmployerId(cMap);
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
      reviewing: applications.filter(
        (a) => a.status === "reviewing" || a.status === "shortlisted",
      ).length,
      accepted: applications.filter((a) => a.status === "accepted").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesStatus =
        statusFilter === "all" || application.status === statusFilter;
      if (!matchesStatus) return false;

      if (!query) return true;
      const job = jobsById[application.jobId];
      const company = job ? companiesByEmployerId[job.employerId] : undefined;
      const haystack = `${job?.title ?? ""} ${job?.categoryName ?? ""} ${job?.location ?? ""} ${company?.name ?? ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [applications, statusFilter, search, jobsById, companiesByEmployerId]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / APPS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const paginatedApplications = useMemo(() => {
    const start = (currentPage - 1) * APPS_PER_PAGE;
    return filteredApplications.slice(start, start + APPS_PER_PAGE);
  }, [filteredApplications, currentPage]);

  const summaryCards = [
    {
      label: "Total Applied",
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
      label: "In Review",
      value: counts.reviewing,
      icon: Sparkles,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Accepted",
      value: counts.accepted,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  const selectedJob = selectedApp ? jobsById[selectedApp.jobId] : undefined;
  const selectedCompany = selectedJob
    ? companiesByEmployerId[selectedJob.employerId]
    : undefined;

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-800 p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-60 rounded-full border-[28px] border-white/10" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              Jobseeker Workspace
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              My Applications
            </h1>
            <p className="mt-2 max-w-xl text-sm text-blue-100/85">
              Track every role you applied to, check employer status updates,
              and review your submitted resumes and cover letters.
            </p>
          </div>

          <Link
            href="/dashboard/jobseeker/jobs"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-blue-50"
          >
            <Search size={17} />
            Explore More Jobs
          </Link>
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
                  <div className="mt-2 h-8 w-12 animate-pulse rounded-lg bg-slate-200" />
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

      {/* Search & Filter Bar */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by job title, company name, category, or location..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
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
        </div>
      </section>

      {loading ? (
        <ApplicationCardSkeletonList count={4} />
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
          <BriefcaseBusiness size={34} className="mx-auto text-slate-400" />
          <h2 className="mt-4 text-base font-bold text-slate-900">
            No matching applications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search query or selecting another status tab.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
              setSearch("");
              setPage(1);
            }}
            className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Show All Applications
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            {paginatedApplications.map((application) => {
              const job = jobsById[application.jobId];
              const company = job
                ? companiesByEmployerId[job.employerId]
                : undefined;

              return (
                <article
                  key={application._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div>
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <CompanyLogo
                          src={company?.logo}
                          name={company?.name ?? job?.title ?? "Company"}
                          sizeClass="size-12 shrink-0"
                          iconSize={22}
                          className="border-2 border-slate-100 shadow-xs"
                        />

                        <div className="min-w-0">
                          <Link
                            href={`/dashboard/jobseeker/jobs/${application.jobId}`}
                            className="block truncate text-lg font-bold text-slate-900 transition hover:text-blue-600"
                          >
                            {job?.title ?? "Job Application"}
                          </Link>

                          {company ? (
                            <Link
                              href={`/companies/${company._id}`}
                              className="mt-0.5 inline-flex items-center gap-1.5 truncate text-xs font-semibold text-blue-600 hover:underline"
                            >
                              <Building2 size={13} className="shrink-0" />
                              <span className="truncate">{company.name}</span>
                            </Link>
                          ) : (
                            <p className="mt-0.5 text-xs text-slate-500">
                              {job?.categoryName ?? `ID: ${application._id}`}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold capitalize ${
                          statusBadgeClasses[application.status] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {application.status}
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-xs text-slate-500">
                      {job?.categoryName && (
                        <span className="font-semibold text-slate-700">
                          {job.categoryName}
                        </span>
                      )}
                      {job?.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-slate-400" />
                          {job.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={13} className="text-slate-400" />
                        Applied{" "}
                        {new Date(application.createdAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </span>
                    </div>

                    {/* Cover Letter Snippet */}
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Cover Letter
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-slate-600">
                        {application.coverLetter}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(application)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <Eye size={14} />
                        Details
                      </button>

                      <a
                        href={application.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                      >
                        <FileText size={14} />
                        Resume
                        <ArrowUpRight size={13} />
                      </a>
                    </div>

                    <Link
                      href={`/dashboard/jobseeker/jobs/${application.jobId}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      View Job
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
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
              <div className="flex items-center gap-3.5">
                <CompanyLogo
                  src={selectedCompany?.logo}
                  name={selectedCompany?.name ?? selectedJob?.title ?? "Company"}
                  sizeClass="size-12 shrink-0"
                  iconSize={22}
                />
                <div>
                  <span
                    className={`inline-flex rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                      statusBadgeClasses[selectedApp.status] ??
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {selectedApp.status}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">
                    {selectedJob?.title ?? "Job Application"}
                  </h2>
                  {selectedCompany && (
                    <Link
                      href={`/companies/${selectedCompany._id}`}
                      className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      {selectedCompany.name}
                      <ArrowUpRight size={14} />
                    </Link>
                  )}
                </div>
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
                  Location & Category
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedJob
                    ? `${selectedJob.categoryName} • ${selectedJob.location}`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Submitted On
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {new Date(selectedApp.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                Open Resume
                <ArrowUpRight size={15} />
              </a>
              <Link
                href={`/dashboard/jobseeker/jobs/${selectedApp.jobId}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                View Job
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
