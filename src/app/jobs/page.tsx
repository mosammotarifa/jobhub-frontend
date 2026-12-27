"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, MapPin, Building2 } from "lucide-react";
import { getJobs } from "@/lib/job.service";
import { getCompanies } from "@/lib/company.service";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/role-routes";
import type { Job } from "@/types/job.types";
import type { Company } from "@/types/company.types";
import Link from "next/link";
import { getCategories } from "@/lib/category.service";
import type { Category } from "@/lib/category.service";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { saveJob, removeSavedJob, getSavedJobs } from "@/lib/saved-job.service";
import CompanyLogo from "@/components/shared/CompanyLogo";
import Pagination from "@/components/shared/Pagination";
import { JobCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

function JobsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending: isSessionPending } = useSession();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "");
  const [location, setLocation] = useState(
    () => searchParams.get("location") ?? "",
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [jobType, setJobType] = useState(
    () => searchParams.get("jobType") ?? "",
  );
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [savingJobId, setSavingJobId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [companiesByEmployerId, setCompaniesByEmployerId] = useState<
    Record<string, Company>
  >({});
  const [categoryId, setCategoryId] = useState(
    () => searchParams.get("categoryId") ?? "",
  );
  const [reloadKey, setReloadKey] = useState(0);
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
        setTotalPages(data.totalPages ?? 1);
        setTotalJobs(data.totalJobs ?? data.jobs?.length ?? 0);
        setJobs(data.jobs);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load jobs.",
        );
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
    reloadKey,
  ]);
  useEffect(() => {
    const fetchMeta = async () => {
      const [categoriesRes, companiesRes] = await Promise.allSettled([
        getCategories(),
        getCompanies(),
      ]);

      if (categoriesRes.status === "fulfilled") {
        setCategories(categoriesRes.value.categories ?? []);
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
  const isJobseekerOrGuest =
    !session?.user || normalizeRole(session.user.role) === "jobseeker";

  const handleToggleSave = async (jobId: string) => {
    if (!session?.user) {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent("/jobs")}`);
      return;
    }

    if (normalizeRole(session.user.role) !== "jobseeker") {
      return;
    }

    try {
      setSavingJobId(jobId);

      if (savedJobIds.includes(jobId)) {
        await removeSavedJob(jobId);
        setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
      } else {
        await saveJob(jobId);
        setSavedJobIds((prev) => [...prev, jobId]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSavingJobId(null);
    }
  };
  useEffect(() => {
    if (
      isSessionPending ||
      !session?.user ||
      normalizeRole(session.user.role) !== "jobseeker"
    ) {
      return;
    }

    let ignore = false;
    getSavedJobs()
      .then((response) => {
        if (!ignore) {
          setSavedJobIds(response.savedJobs.map((job) => job._id));
        }
      })
      .catch(() => {
        // Ignore if session is unavailable.
      });

    return () => {
      ignore = true;
    };
  }, [isSessionPending, session?.user]);
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-950 to-blue-700 px-4 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl">
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
            Find your opportunity
          </span>

          <h1 className="mt-6 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Find Your Next
            <span className="text-blue-300"> Career Move.</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-blue-100 sm:text-lg">
            Discover opportunities, explore companies, and find a job that
            matches your skills and career goals.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Section */}
        <section className="-mt-20 relative rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-7">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Search Jobs</h2>
            <p className="mt-1 text-sm text-slate-500">
              Use the filters below to find your perfect opportunity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Job Title */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Job Title
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <Search size={19} className="shrink-0 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. Frontend Developer"
                  className="w-full bg-transparent py-3 text-sm text-slate-900 placeholder:text-slate-500 outline-none"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Location
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <MapPin size={19} className="shrink-0 text-slate-400" />
                <input
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. Dhaka"
                  className="w-full bg-transparent py-3 text-sm text-slate-900 placeholder:text-slate-500 outline-none"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Job Type */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Job Type
              </label>
              <select
                value={jobType}
                onChange={(e) => {
                  setJobType(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">All Job Types</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="remote">Remote</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
              </select>
            </div>

            {/* Minimum Salary */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Minimum Salary (৳)
              </label>
              <input
                type="number"
                min="0"
                placeholder="Minimum salary"
                value={minSalary}
                onChange={(e) => {
                  setMinSalary(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Maximum Salary */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Maximum Salary (৳)
              </label>
              <input
                type="number"
                min="0"
                placeholder="Maximum salary"
                value={maxSalary}
                onChange={(e) => {
                  setMaxSalary(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Bottom Filter Actions */}
          <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-700">
                Sort By:
              </label>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="salaryLowToHigh">Salary: Low to High</option>
                <option value="salaryHighToLow">Salary: High to Low</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              Clear All Filters
            </button>
          </div>
        </section>

        {/* Job Results */}
        <section className="mt-12">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Latest Job Opportunities
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore available positions and take your next step.
              </p>
            </div>

            {!loading && !error && (
              <span className="text-sm font-medium text-slate-500">
                Showing {jobs.length} of {totalJobs} jobs
              </span>
            )}
          </div>

          {loading ? (
            <JobCardSkeletonGrid count={9} columns="3" />
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
              <p className="font-semibold text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((prev) => prev + 1)}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-blue-50">
                <Search size={25} className="text-blue-600" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-slate-900">
                No Jobs Found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                We couldn&apos;t find any jobs matching your filters. Try changing
                your search criteria or clear all filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => {
                  const company = companiesByEmployerId[job.employerId];
                  return (
                  <article
                    key={job._id}
                    className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                        {job.categoryName}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-600">
                          {job.jobType}
                        </span>

                        {isJobseekerOrGuest && (
                          <button
                            type="button"
                            onClick={() => handleToggleSave(job._id)}
                            disabled={savingJobId === job._id}
                            aria-label={
                              savedJobIds.includes(job._id)
                                ? "Remove saved job"
                                : "Save job"
                            }
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
                          >
                            {savedJobIds.includes(job._id) ? (
                              <BookmarkCheck
                                size={19}
                                className="text-blue-600"
                              />
                            ) : (
                              <Bookmark size={19} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <CompanyLogo
                        src={company?.logo}
                        name={company?.name ?? job.title}
                        sizeClass="size-11 shrink-0"
                        iconSize={20}
                        className="border-2 border-slate-100 shadow-xs"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold text-slate-900 transition group-hover:text-blue-700">
                          {job.title}
                        </h3>
                        {company ? (
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold text-blue-600">
                            <Building2 size={12} className="shrink-0" />
                            <span className="truncate">{company.name}</span>
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-slate-400">
                            Verified Employer
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
                      {job.description}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm">
                      <div className="flex items-center gap-2 text-slate-500">
                        <MapPin size={16} className="shrink-0 text-slate-400" />
                        <span>{job.location}</span>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          Salary Range
                        </p>
                        <p className="mt-1 font-bold text-slate-900">
                          ৳{job.salary.min.toLocaleString("en-BD")} - ৳
                          {job.salary.max.toLocaleString("en-BD")}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/jobs/${job._id}`}
                      className="mt-6 block rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                      View Details
                    </Link>
                  </article>
                  );
                })}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <JobCardSkeletonGrid count={6} columns="3" />
          </div>
        </main>
      }
    >
      <JobsPageContent />
    </Suspense>
  );
}
