"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Search,
  Trash2,
} from "lucide-react";
import { getSavedJobs, removeSavedJob } from "@/lib/saved-job.service";
import type { Job } from "@/types/job.types";
import { JobCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

export default function MySavedJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [removingJobId, setRemovingJobId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const response = await getSavedJobs();
      setJobs(response.savedJobs ?? []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load saved jobs.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadSavedJobs = async () => {
      try {
        const response = await getSavedJobs();

        if (!ignore) {
          setJobs(response.savedJobs ?? []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load saved jobs.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadSavedJobs();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return jobs;
    return jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(query) ||
        job.categoryName.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query),
    );
  }, [jobs, search]);

  const handleRemove = async (jobId: string) => {
    try {
      setRemovingJobId(jobId);
      await removeSavedJob(jobId);
      setJobs((prev) => prev.filter((job) => job._id !== jobId));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove saved job.",
      );
    } finally {
      setRemovingJobId(null);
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
            My Saved Jobs
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Keep track of opportunities you bookmarked and apply before their
            deadlines.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-5 py-3">
          <Bookmark size={20} className="text-purple-600" />
          <div className="text-sm">
            <span className="font-bold text-slate-900">{jobs.length}</span>{" "}
            <span className="text-slate-500">
              saved {jobs.length === 1 ? "job" : "jobs"}
            </span>
          </div>
        </div>
      </section>

      {/* Search Bar */}
      {jobs.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter saved jobs by title, category, or location..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </section>
      )}

      {loading ? (
        <JobCardSkeletonGrid count={6} columns="3" />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={fetchSavedJobs}
            className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
            <Bookmark size={30} />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No Saved Jobs Yet
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Browse jobs and bookmark the opportunities you like.
          </p>
          <Link
            href="/dashboard/jobseeker/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Explore Jobs
            <ArrowUpRight size={17} />
          </Link>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-800">
            No saved jobs match &ldquo;{search}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Clear Filter
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredJobs.map((job) => (
            <article
              key={job._id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {job.categoryName}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemove(job._id)}
                  disabled={removingJobId === job._id}
                  aria-label="Remove saved job"
                  className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <h2 className="mt-4 text-lg font-bold text-slate-900">
                {job.title}
              </h2>

              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
                {job.description}
              </p>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-slate-400" />
                  <span>{job.location}</span>
                </div>

                <div className="flex items-center gap-2 capitalize">
                  <BriefcaseBusiness size={14} className="text-slate-400" />
                  <span>{job.jobType.replace("-", " ")}</span>
                </div>

                <div className="flex items-center gap-2">
                  <CalendarDays size={14} className="text-slate-400" />
                  <span>
                    Deadline: {new Date(job.deadline).toLocaleDateString()}
                  </span>
                </div>

                <p className="pt-1 text-sm font-bold text-slate-900">
                  ৳{job.salary.min.toLocaleString("en-BD")} – ৳
                  {job.salary.max.toLocaleString("en-BD")}
                </p>
              </div>

              <div className="mt-5 flex gap-2">
                <Link
                  href={`/dashboard/jobseeker/jobs/${job._id}`}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  View Details
                  <ArrowUpRight size={14} />
                </Link>
                <Link
                  href={`/dashboard/jobseeker/jobs/${job._id}/apply`}
                  className="flex flex-1 items-center justify-center rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  Apply Now
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
