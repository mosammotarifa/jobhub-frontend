"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  MapPin,
  Clock,
  CalendarDays,
  RotateCcw,
} from "lucide-react";
import { getJobs } from "@/lib/job.service";
import type { Job } from "@/types/job.types";
import { JobCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

const LatestJobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    getJobs({ sortBy: "newest", limit: 6 })
      .then((data) => {
        if (!ignore) {
          setJobs((data.jobs ?? []).slice(0, 6));
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load latest jobs.",
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  const formatSalary = (min: number, max: number) =>
    `৳${min.toLocaleString("en-BD")} - ৳${max.toLocaleString("en-BD")}`;

  return (
    <section className="bg-white px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              New Opportunities
            </p>

            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Latest Jobs
            </h2>

            <p className="mt-3 max-w-xl text-slate-500">
              Discover the latest job opportunities and take your next career
              step.
            </p>
          </div>

          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Browse All Jobs
            <ArrowRight size={18} />
          </Link>
        </div>

        {loading ? (
          <JobCardSkeletonGrid count={6} columns="3" />
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <RotateCcw size={15} />
              Try Again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-16 text-center">
            <BriefcaseBusiness className="mx-auto text-slate-400" size={38} />
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              No latest jobs available
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              New opportunities published by employers will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="mb-5 flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BriefcaseBusiness size={24} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-slate-900 transition group-hover:text-blue-600">
                      {job.title}
                    </h3>

                    <p className="mt-1 truncate text-sm font-medium text-blue-600">
                      {job.categoryName}
                    </p>
                  </div>
                </div>

                <div className="mb-5 flex flex-wrap gap-3 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={15} />
                    {job.location}
                  </span>

                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <Clock size={15} />
                    {job.jobType.replace("-", " ")}
                  </span>
                </div>

                <div className="mt-auto border-t border-slate-100 pt-5">
                  <p className="font-bold text-slate-900">
                    {formatSalary(job.salary.min, job.salary.max)}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <CalendarDays size={13} />
                      Deadline: {new Date(job.deadline).toLocaleDateString("en-BD")}
                    </span>

                    <Link
                      href={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LatestJobs;
