"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Globe,
  MapPin,
} from "lucide-react";
import { getCompanyById } from "@/lib/company.service";
import { getJobs } from "@/lib/job.service";
import type { Company } from "@/types/company.types";
import type { Job } from "@/types/job.types";
import CompanyLogo from "@/components/shared/CompanyLogo";
import CompanyCover from "@/components/shared/CompanyCover";
import RequireRole from "@/components/auth/RequireRole";
import { DetailPageSkeleton } from "@/components/skeletons/PageSkeletons";

export default function CompanyDetailsPage() {
  const params = useParams<{ id: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [openJobs, setOpenJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCompanyAndJobs = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getCompanyById(params.id);
        const loadedCompany = response.company;
        setCompany(loadedCompany);

        if (loadedCompany?.employerId) {
          try {
            const allJobs: Job[] = [];
            let page = 1;
            let hasNextPage = true;

            while (hasNextPage) {
              const jobsRes = await getJobs({ page, limit: 100 });
              allJobs.push(...(jobsRes.jobs ?? []));
              hasNextPage = Boolean(jobsRes.hasNextPage);
              page += 1;
            }

            setOpenJobs(
              allJobs.filter(
                (job) =>
                  job.employerId === loadedCompany.employerId &&
                  job.status === "active",
              ),
            );
          } catch {
            setOpenJobs([]);
          }
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load company",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCompanyAndJobs();
  }, [params.id]);

  if (loading) {
    return (
      <RequireRole
        fallback={
          <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-16">
            <div className="mx-auto max-w-6xl">
              <DetailPageSkeleton />
            </div>
          </main>
        }
      >
        <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-16">
          <div className="mx-auto max-w-6xl">
            <DetailPageSkeleton />
          </div>
        </main>
      </RequireRole>
    );
  }

  if (error || !company) {
    return (
      <RequireRole>
        <main className="min-h-screen bg-slate-50 px-4 py-16">
          <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Building2 size={38} className="mx-auto text-slate-400" />
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Company Not Found
            </h1>
            <p className="mt-2 text-sm text-red-600">
              {error || "The requested company profile could not be found."}
            </p>
            <Link
              href="/companies"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <ArrowLeft size={16} />
              Back to Companies
            </Link>
          </div>
        </main>
      </RequireRole>
    );
  }

  return (
    <RequireRole>
      <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Company Header Banner */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <CompanyCover
            src={company.coverImage}
            name={company.name}
            heightClass="h-52 sm:h-64"
          >
            <div className="absolute left-6 top-5">
              <Link
                href="/companies"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/35 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-slate-950/55"
              >
                <ArrowLeft size={15} />
                Back to Companies
              </Link>
            </div>
          </CompanyCover>

          <div className="px-6 pb-8 pt-6 sm:px-10 sm:pt-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <CompanyLogo
                  src={company.logo}
                  name={company.name}
                  sizeClass="size-24 sm:size-28 shrink-0"
                />

                <div className="min-w-0 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                      {company.industry}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={12} />
                      Verified Employer
                    </span>
                  </div>

                  <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {company.name}
                  </h1>
                  <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} className="shrink-0 text-blue-600" />
                    <span>{company.location}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Globe size={16} />
                    Website
                    <ArrowUpRight size={15} />
                  </a>
                )}

                <a
                  href="#open-positions"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <BriefcaseBusiness size={16} />
                  {openJobs.length} Open{" "}
                  {openJobs.length === 1 ? "Position" : "Positions"}
                </a>
              </div>
            </div>

            {/* Quick Facts Strip */}
            <div className="mt-8 grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Open Roles
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {openJobs.length}
                </p>
              </div>
              <div className="rounded-xl bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Industry
                </p>
                <p className="mt-1.5 truncate text-base font-bold text-slate-900">
                  {company.industry}
                </p>
              </div>
              <div className="rounded-xl bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Location
                </p>
                <p className="mt-1.5 truncate text-base font-bold text-slate-900">
                  {company.location}
                </p>
              </div>
              <div className="rounded-xl bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Hiring Status
                </p>
                <p className="mt-1.5 text-base font-bold text-emerald-700">
                  {openJobs.length > 0 ? "Actively Hiring" : "Profile Active"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Body Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* About */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Building2 size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    About {company.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Company overview and mission
                  </p>
                </div>
              </div>

              <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                {company.description}
              </p>
            </section>

            {/* Open Positions */}
            <section
              id="open-positions"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Open Positions
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Current active opportunities at {company.name}.
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {openJobs.length} available
                </span>
              </div>

              {openJobs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                  <BriefcaseBusiness
                    size={28}
                    className="mx-auto text-slate-400"
                  />
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No active job openings right now
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Check back soon or browse similar opportunities on JobHub.
                  </p>
                  <Link
                    href="/jobs"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Browse All Jobs
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {openJobs.map((job) => (
                    <article
                      key={job._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 p-5 transition hover:border-blue-200 hover:bg-slate-50/70 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                          {job.categoryName}
                        </span>
                        <h3 className="mt-2 truncate text-base font-bold text-slate-900">
                          {job.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={13} className="text-slate-400" />
                            {job.location}
                          </span>
                          <span className="capitalize">
                            {job.jobType.replace("-", " ")}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={13} className="text-slate-400" />
                            Deadline:{" "}
                            {new Date(job.deadline).toLocaleDateString()}
                          </span>
                          <span className="font-semibold text-slate-800">
                            ৳{job.salary.min.toLocaleString()}–৳
                            {job.salary.max.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/jobs/${job._id}`}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        View & Apply
                        <ArrowUpRight size={14} />
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-bold text-slate-900">
                Company Information
              </h2>

              <div className="space-y-5">
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Industry
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {company.industry}
                  </p>
                </div>

                <div className="border-t border-slate-100" />

                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Location
                  </p>
                  <div className="flex items-start gap-2 text-sm text-slate-700">
                    <MapPin
                      size={17}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />
                    <span>{company.location}</span>
                  </div>
                </div>

                {company.website && (
                  <>
                    <div className="border-t border-slate-100" />

                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Official Website
                      </p>
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                      >
                        <Globe size={16} />
                        {company.website.replace(/^https?:\/\//, "")}
                      </a>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-sky-50 p-6">
              <h3 className="text-base font-bold text-slate-900">
                Looking for more options?
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Explore other verified organizations and open roles across
                JobHub.
              </p>
              <Link
                href="/jobs"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Explore All Jobs
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
    </RequireRole>
  );
}
