"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
} from "lucide-react";
import { getJobs } from "@/lib/job.service";
import { getCompanies } from "@/lib/company.service";
import { getCategories, type Category } from "@/lib/category.service";
import { getMyApplications } from "@/lib/application.service";
import {
  getSavedJobs,
  removeSavedJob,
  saveJob,
} from "@/lib/saved-job.service";
import type { Job } from "@/types/job.types";
import type { Company } from "@/types/company.types";
import CompanyLogo from "@/components/shared/CompanyLogo";
import Pagination from "@/components/shared/Pagination";
import { JobCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

export default function JobseekerFindJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [companiesByEmployerId, setCompaniesByEmployerId] = useState<
    Record<string, Company>
  >({});
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [savingJobId, setSavingJobId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [jobType, setJobType] = useState("");
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMeta = async () => {
      const [categoriesRes, savedRes, appsRes, companiesRes] =
        await Promise.allSettled([
          getCategories(),
          getSavedJobs(),
          getMyApplications(),
          getCompanies(),
        ]);

      if (categoriesRes.status === "fulfilled") {
        setCategories(categoriesRes.value.categories ?? []);
      }
      if (savedRes.status === "fulfilled") {
        setSavedJobIds(
          (savedRes.value.savedJobs ?? []).map((job) => job._id),
        );
      }
      if (appsRes.status === "fulfilled") {
        setAppliedJobIds(
          (appsRes.value.applications ?? []).map((app) => app.jobId),
        );
      }
      if (companiesRes.status === "fulfilled") {
        const map: Record<string, Company> = {};
        for (const company of companiesRes.value.companies ?? []) {
          if (company.employerId) {
            map[company.employerId] = company;
          }
        }
        setCompaniesByEmployerId(map);
      }
    };

    fetchMeta();
  }, []);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getJobs({
          search: search.trim(),
          location: location.trim(),
          categoryId,
          jobType,
          minSalary: minSalary ? Number(minSalary) : undefined,
          maxSalary: maxSalary ? Number(maxSalary) : undefined,
          sortBy,
          page,
          limit: 9,
        });
        setJobs(data.jobs ?? []);
        setTotalPages(data.totalPages ?? 1);
        setTotalJobs(data.totalJobs ?? data.jobs?.length ?? 0);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load jobs.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [
    search,
    location,
    categoryId,
    jobType,
    minSalary,
    maxSalary,
    sortBy,
    page,
  ]);

  const handleResetFilters = () => {
    setSearch("");
    setLocation("");
    setCategoryId("");
    setJobType("");
    setMinSalary("");
    setMaxSalary("");
    setSortBy("newest");
    setPage(1);
  };

  const handleToggleSave = async (jobId: string) => {
    try {
      setSavingJobId(jobId);
      if (savedJobIds.includes(jobId)) {
        await removeSavedJob(jobId);
        setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
      } else {
        await saveJob(jobId);
        setSavedJobIds((prev) => [...prev, jobId]);
      }
    } catch (err) {
      console.error("Failed to toggle saved job:", err);
    } finally {
      setSavingJobId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Jobseeker Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Find Jobs
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Browse active opportunities, view full job details, bookmark roles,
            and apply directly.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-5 py-3">
          <BriefcaseBusiness size={20} className="text-blue-600" />
          <div className="text-sm">
            <span className="font-bold text-slate-900">{totalJobs}</span>{" "}
            <span className="text-slate-500">open positions</span>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Search & Filter Jobs
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Narrow down roles by title, category, location, type, or salary.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw size={14} />
            Reset Filters
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Job title or keyword..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="relative">
            <MapPin
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              placeholder="Location (e.g. Dhaka, Remote)"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={jobType}
            onChange={(e) => {
              setJobType(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Job Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="remote">Remote</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
          </select>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={0}
              value={minSalary}
              onChange={(e) => {
                setMinSalary(e.target.value);
                setPage(1);
              }}
              placeholder="Min ৳"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <input
              type="number"
              min={0}
              value={maxSalary}
              onChange={(e) => {
                setMaxSalary(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="salary_high">Sort: Salary High to Low</option>
            <option value="salary_low">Sort: Salary Low to High</option>
          </select>
        </div>
      </section>

      {/* Results */}
      {loading ? (
        <JobCardSkeletonGrid count={9} columns="3" />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
          {error}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <BriefcaseBusiness size={34} className="mx-auto text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No matching jobs found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing or adjusting your search filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => {
              const isSaved = savedJobIds.includes(job._id);
              const hasApplied = appliedJobIds.includes(job._id);
              const company = companiesByEmployerId[job.employerId];

              return (
                <article
                  key={job._id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {job.categoryName}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                        {job.jobType.replace("-", " ")}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleSave(job._id)}
                      disabled={savingJobId === job._id}
                      aria-label={isSaved ? "Remove saved job" : "Save job"}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
                    >
                      {isSaved ? (
                        <BookmarkCheck size={17} className="text-blue-600" />
                      ) : (
                        <Bookmark size={17} />
                      )}
                    </button>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <CompanyLogo
                      src={company?.logo}
                      name={company?.name ?? job.title}
                      sizeClass="size-11 shrink-0"
                      iconSize={20}
                      className="border-2 border-slate-100 shadow-xs"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold text-slate-900">
                        {job.title}
                      </h2>
                      {company ? (
                        <Link
                          href={`/companies/${company._id}`}
                          className="mt-0.5 inline-flex items-center gap-1 truncate text-xs font-semibold text-blue-600 hover:underline"
                        >
                          <Building2 size={12} className="shrink-0" />
                          <span className="truncate">{company.name}</span>
                        </Link>
                      ) : (
                        <p className="mt-0.5 text-xs text-slate-400">
                          Verified Employer
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
                    {job.description}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <p className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400" />
                      {job.location}
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays size={14} className="text-slate-400" />
                      Deadline: {new Date(job.deadline).toLocaleDateString()}
                    </p>
                    <p className="pt-1 text-sm font-bold text-slate-900">
                      ৳{job.salary.min.toLocaleString("en-BD")} – ৳
                      {job.salary.max.toLocaleString("en-BD")}
                    </p>
                  </div>

                  <div className="mt-5 flex gap-2.5">
                    <Link
                      href={`/dashboard/jobseeker/jobs/${job._id}`}
                      className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      View Details
                      <ArrowUpRight size={14} />
                    </Link>

                    {hasApplied ? (
                      <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 size={14} />
                        Applied
                      </span>
                    ) : (
                      <Link
                        href={`/dashboard/jobseeker/jobs/${job._id}/apply`}
                        className="flex flex-1 items-center justify-center rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Apply Now
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
