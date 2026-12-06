"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Clock,
  RotateCcw,
} from "lucide-react";
import { getJobs } from "@/lib/job.service";
import { Job } from "@/types/job.types";
import { JobCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

export default function FeaturedJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    getJobs()
      .then((data) => {
        if (!ignore) {
          setJobs(data.jobs.slice(0, 6));
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Something went wrong");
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

  const formatSalary = (min: number, max: number) => {
    return `৳${min.toLocaleString("en-BD")} - ৳${max.toLocaleString("en-BD")}`;
  };

  return (
    <section className="relative overflow-hidden bg-slate-50 py-24">
      <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-blue-100/50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Section Header */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Opportunities for you
            </div>

            <h2 className="max-w-2xl text-4xl font-extrabold tracking-tight text-slate-950 md:text-5xl">
              Your next career move
              <span className="text-blue-600"> starts here.</span>
            </h2>

            <p className="mt-4 max-w-lg text-base leading-7 text-slate-500">
              Discover exciting opportunities and find a role that matches your
              ambitions.
            </p>
          </div>

          <Link
            href="/jobs"
            className="group inline-flex w-fit items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-blue-600 hover:text-blue-600"
          >
            Browse all jobs
            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Section Label */}
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Latest opportunities
          </h3>

          <span className="text-sm font-medium text-slate-400">
            {jobs.length} {jobs.length === 1 ? "position" : "positions"}
          </span>
        </div>

        {/* Loading State */}
        {loading && <JobCardSkeletonGrid count={6} columns="3" />}

        {/* Error State */}
        {!loading && error && (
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
        )}

        {/* Empty State */}
        {!loading && !error && jobs.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <BriefcaseBusiness className="mx-auto text-slate-400" size={38} />

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No jobs found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              New opportunities will be listed here soon.
            </p>
          </div>
        )}

        {/* Job List */}
        {!loading && !error && jobs.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <article
                key={job._id}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60"
              >
                {/* Top Labels */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                    {job.categoryName}
                  </span>

                  <span className="rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-700">
                    {job.jobType}
                  </span>
                </div>

                {/* Job Information */}
                <div className="mt-6 flex items-start gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-xl font-extrabold text-white shadow-md shadow-blue-100">
                    {job.title.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold leading-snug text-slate-950 transition group-hover:text-blue-600">
                      {job.title}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-slate-400">
                      Featured opportunity
                    </p>
                  </div>
                </div>

                {/* Description */}
                <p className="mt-5 line-clamp-3 min-h-[72px] text-sm leading-6 text-slate-500">
                  {job.description}
                </p>

                {/* Job Details */}
                <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} className="shrink-0 text-blue-500" />
                    {job.location}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Clock size={16} className="shrink-0 text-blue-500" />
                    Deadline:{" "}
                    {new Date(job.deadline).toLocaleDateString("en-BD")}
                  </div>
                </div>

                {/* Salary */}
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Monthly salary
                  </p>

                  <p className="mt-1 text-xl font-extrabold text-slate-950">
                    {formatSalary(job.salary.min, job.salary.max)}
                  </p>
                </div>

                {/* Action */}
                <div className="mt-auto pt-6">
                  <Link
                    href={`/jobs/${job._id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
                  >
                    View job details
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Bottom Link */}
        {!loading && !error && jobs.length > 0 && (
          <div className="mt-10 text-center">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-blue-600"
            >
              Discover more opportunities
              <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
