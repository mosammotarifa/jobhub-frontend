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
  Building2,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  Globe,
  MapPin,
} from "lucide-react";
import { getJobById } from "@/lib/job.service";
import { getCompanies } from "@/lib/company.service";
import { getMyApplications } from "@/lib/application.service";
import {
  getSavedJobs,
  removeSavedJob,
  saveJob,
} from "@/lib/saved-job.service";
import type { Job } from "@/types/job.types";
import type { Company } from "@/types/company.types";
import CompanyCover from "@/components/shared/CompanyCover";
import CompanyLogo from "@/components/shared/CompanyLogo";
import { DetailPageSkeleton } from "@/components/skeletons/PageSkeletons";

export default function JobseekerJobDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [job, setJob] = useState<Job | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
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

        const [jobRes, savedRes, appsRes, companiesRes] =
          await Promise.allSettled([
            getJobById(id),
            getSavedJobs(),
            getMyApplications(),
            getCompanies(),
          ]);

        if (jobRes.status === "fulfilled") {
          const loadedJob = jobRes.value.job;
          setJob(loadedJob);

          if (companiesRes.status === "fulfilled") {
            const matched =
              (companiesRes.value.companies ?? []).find(
                (item) => item.employerId === loadedJob.employerId,
              ) ?? null;
            setCompany(matched);
          }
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
      {/* Header Card with Company Cover & Identity */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <CompanyCover
          src={company?.coverImage}
          name={company?.name ?? job.title}
          heightClass="h-44 sm:h-52"
        >
          <div className="absolute inset-x-6 top-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard/jobseeker/jobs"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/35 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-slate-950/55"
            >
              <ArrowLeft size={15} />
              Back to Find Jobs
            </Link>

            <span
              className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize backdrop-blur-md ${
                job.status === "active"
                  ? "bg-emerald-500/90 text-white"
                  : "bg-slate-900/75 text-slate-200"
              }`}
            >
              {job.status}
            </span>
          </div>
        </CompanyCover>

        <div className="px-6 pb-8 pt-6 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <CompanyLogo
                src={company?.logo}
                name={company?.name ?? job.title}
                sizeClass="size-20 sm:size-24 shrink-0"
                iconSize={34}
              />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {job.categoryName}
                  </span>
                  <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                    {job.jobType.replace("-", " ")}
                  </span>
                </div>

                <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {job.title}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-500">
                  {company ? (
                    <Link
                      href={`/companies/${company._id}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:underline"
                    >
                      <Building2 size={15} />
                      {company.name}
                      <ArrowUpRight size={14} />
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                      <Building2 size={15} className="text-slate-400" />
                      Verified Employer
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={15} className="text-slate-400" />
                    {job.location}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={15} className="text-slate-400" />
                    Deadline: {new Date(job.deadline).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleToggleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-60"
              >
                {isSaved ? (
                  <BookmarkCheck size={17} className="text-blue-600" />
                ) : (
                  <Bookmark size={17} />
                )}
                {isSaved ? "Saved" : "Save Job"}
              </button>

              {hasApplied ? (
                <Link
                  href="/dashboard/jobseeker/applications"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2 size={17} />
                  Applied • View Status
                </Link>
              ) : (
                <Link
                  href={`/dashboard/jobseeker/jobs/${job._id}/apply`}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  Apply Now
                  <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
          </div>

          {/* Key Highlights Strip */}
          <div className="mt-7 grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Salary Range
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-base font-bold text-slate-900">
                <DollarSign size={16} className="shrink-0 text-blue-600" />৳
                {job.salary.min.toLocaleString("en-BD")} – ৳
                {job.salary.max.toLocaleString("en-BD")}
              </p>
            </div>

            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Employment Type
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-base font-bold capitalize text-slate-900">
                <BriefcaseBusiness
                  size={16}
                  className="shrink-0 text-blue-600"
                />
                {job.jobType.replace("-", " ")}
              </p>
            </div>

            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Work Location
              </p>
              <p className="mt-1.5 truncate text-base font-bold text-slate-900">
                {job.location}
              </p>
            </div>

            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Deadline
              </p>
              <p className="mt-1.5 text-base font-bold text-slate-900">
                {new Date(job.deadline).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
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

        {/* Sidebar: Apply + Company Info */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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

          {company && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Hiring Company
              </p>

              <div className="mt-4 flex items-center gap-3.5">
                <CompanyLogo
                  src={company.logo}
                  name={company.name}
                  sizeClass="size-14 shrink-0"
                  iconSize={24}
                />
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-slate-900">
                    {company.name}
                  </h3>
                  <p className="truncate text-xs font-semibold text-blue-600">
                    {company.industry}
                  </p>
                </div>
              </div>

              <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                {company.description}
              </p>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <p className="flex items-center gap-2">
                  <MapPin size={14} className="shrink-0 text-slate-400" />
                  {company.location}
                </p>
                {company.website && (
                  <p className="flex items-center gap-2">
                    <Globe size={14} className="shrink-0 text-slate-400" />
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate text-blue-600 hover:underline"
                    >
                      {company.website.replace(/^https?:\/\//, "")}
                    </a>
                  </p>
                )}
              </div>

              <Link
                href={`/companies/${company._id}`}
                className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                View Company Profile
                <ArrowUpRight size={15} />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
