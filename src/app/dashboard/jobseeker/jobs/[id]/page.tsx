"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  MapPin,
} from "lucide-react";
import { getJobById } from "@/lib/job.service";
import { getMyApplications } from "@/lib/application.service";
import {
  getSavedJobs,
  removeSavedJob,
  saveJob,
} from "@/lib/saved-job.service";
import type { Job } from "@/types/job.types";
import { DetailPageSkeleton } from "@/components/skeletons/PageSkeletons";

export default function JobseekerJobDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [job, setJob] = useState<Job | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [jobRes, savedRes, appsRes] = await Promise.allSettled([
          getJobById(id),
          getSavedJobs(),
          getMyApplications(),
        ]);

        if (jobRes.status === "fulfilled") {
          setJob(jobRes.value.job);
        } else {
          setError(
            jobRes.reason instanceof Error
              ? jobRes.reason.message
              : "Failed to load job details.",
          );
        }

        if (savedRes.status === "fulfilled") {
          setIsSaved(
            (savedRes.value.savedJobs ?? []).some((item) => item._id === id),
          );
        }

        if (appsRes.status === "fulfilled") {
          setHasApplied(
            (appsRes.value.applications ?? []).some((app) => app.jobId === id),
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const handleToggleSave = async () => {
    if (!job) return;
    try {
      setSaving(true);
      if (isSaved) {
        await removeSavedJob(job._id);
        setIsSaved(false);
      } else {
        await saveJob(job._id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error("Failed to toggle save:", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <DetailPageSkeleton />;
  }

  if (error || !job) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-medium text-red-600">
          {error || "Job not found."}
        </p>
        <Link
          href="/dashboard/jobseeker/jobs"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <ArrowLeft size={16} />
          Back to Find Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-6 text-white shadow-sm sm:p-8">
        <Link
          href="/dashboard/jobseeker/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-200 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Find Jobs
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-100">
              {job.categoryName}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {job.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-blue-100">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1.5 capitalize">
                <BriefcaseBusiness size={15} />
                {job.jobType.replace("-", " ")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={15} />
                Deadline: {new Date(job.deadline).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleToggleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
              {isSaved ? "Saved" : "Save Job"}
            </button>

            {hasApplied ? (
              <Link
                href="/dashboard/jobseeker/applications"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                <CheckCircle2 size={17} />
                Applied • View Status
              </Link>
            ) : (
              <Link
                href={`/dashboard/jobseeker/jobs/${job._id}/apply`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-950 shadow-sm transition hover:bg-blue-50"
              >
                Apply Now
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Overview Metrics */}
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <DollarSign size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Salary Range</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  ৳{job.salary.min.toLocaleString("en-BD")} – ৳
                  {job.salary.max.toLocaleString("en-BD")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <CalendarDays size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Application Deadline</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {new Date(job.deadline).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Description & Lists */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Job Description
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
              {job.description}
            </p>

            <h3 className="mt-8 text-base font-bold text-slate-900">
              Responsibilities
            </h3>
            <ul className="mt-4 space-y-3">
              {job.responsibilities.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                >
                  <CheckCircle2
                    size={17}
                    className="mt-1 shrink-0 text-blue-600"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-8 text-base font-bold text-slate-900">
              Requirements
            </h3>
            <ul className="mt-4 space-y-3">
              {job.requirements.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                >
                  <CheckCircle2
                    size={17}
                    className="mt-1 shrink-0 text-blue-600"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Apply Sidebar */}
        <aside>
          <div className="sticky top-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              {hasApplied
                ? "Application Submitted"
                : "Interested in this role?"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {hasApplied
                ? "You have already applied to this position. Track its status in My Applications."
                : "Submit your resume and cover letter to apply directly."}
            </p>

            {hasApplied ? (
              <Link
                href="/dashboard/jobseeker/applications"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                View My Applications
                <ArrowUpRight size={16} />
              </Link>
            ) : (
              <Link
                href={`/dashboard/jobseeker/jobs/${job._id}/apply`}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Apply Now
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
