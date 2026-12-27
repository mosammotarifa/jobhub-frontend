"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getJobById } from "@/lib/job.service";
import { getCompanies } from "@/lib/company.service";
import {
  getSavedJobs,
  removeSavedJob,
  saveJob,
} from "@/lib/saved-job.service";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/role-routes";
import type { Job } from "@/types/job.types";
import type { Company } from "@/types/company.types";
import CompanyCover from "@/components/shared/CompanyCover";
import CompanyLogo from "@/components/shared/CompanyLogo";
import { DetailPageSkeleton } from "@/components/skeletons/PageSkeletons";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  MapPin,
  BriefcaseBusiness,
  Clock,
  DollarSign,
  Building2,
  CheckCircle2,
  Globe,
} from "lucide-react";
const JobDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();

  const [job, setJob] = useState<Job | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const [jobRes, companiesRes] = await Promise.allSettled([
          getJobById(id),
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
          setError("Failed to load job details.");
        }
      } catch {
        setError("Failed to load job details.");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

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
      .then((savedRes) => {
        if (!ignore) {
          setIsSaved(
            (savedRes.savedJobs ?? []).some((item) => item._id === id),
          );
        }
      })
      .catch(() => {
        // Ignore if session is unavailable.
      });

    return () => {
      ignore = true;
    };
  }, [id, isSessionPending, session?.user]);

  const isJobseekerOrGuest =
    !session?.user || normalizeRole(session.user.role) === "jobseeker";

  const handleToggleSave = async () => {
    if (!job) return;
    if (!session?.user) {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(`/jobs/${job._id}`)}`);
      return;
    }
    if (normalizeRole(session.user.role) !== "jobseeker") return;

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
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-5xl">
          <DetailPageSkeleton />
        </div>
      </main>
    );
  }

  if (error || !job) {
    return (
      <p className="py-20 text-center text-red-500">
        {error || "Job not found."}
      </p>
    );
  }
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header Card with Company Cover & Identity */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <CompanyCover
            src={company?.coverImage}
            name={company?.name ?? job.title}
            heightClass="h-44 sm:h-56"
          >
            <div className="absolute left-6 top-5">
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/35 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-slate-950/55"
              >
                <ArrowLeft size={15} />
                Back to jobs
              </Link>
            </div>
          </CompanyCover>

          <div className="px-6 pb-8 pt-6 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <CompanyLogo
                src={company?.logo}
                name={company?.name ?? job.title}
                sizeClass="size-20 sm:size-24 shrink-0"
                iconSize={34}
              />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {job.categoryName}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                    {job.jobType.replace("-", " ")}
                  </span>
                </div>

                <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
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
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Details */}
        <section className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Job Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="text-xl font-bold text-slate-900">Job Overview</h2>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <BriefcaseBusiness size={21} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Job Type</p>
                  <div className="mt-1 font-semibold text-slate-800">
                    {job.jobType}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <MapPin size={21} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <div className="mt-1 font-semibold text-slate-800">
                    {job.location}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <DollarSign size={21} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Salary</p>
                  <div className="mt-1 font-semibold text-slate-800">
                    {job.salary.min.toLocaleString()} -{" "}
                    {job.salary.max.toLocaleString()} BDT
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Clock size={21} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">
                    Application Deadline.
                  </p>
                  <div className="mt-1 font-semibold text-slate-800">
                    {new Date(job.deadline).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="text-xl font-bold text-slate-900">
              Job Description
            </h2>

            <div className="mt-4 leading-7 text-slate-600">
              {job.description}
            </div>

            <h3 className="mt-8 font-bold text-slate-900">Responsibilities</h3>

            <ul className="mt-4 space-y-3">
              {job.responsibilities.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                >
                  <CheckCircle2
                    size={18}
                    className="mt-1 shrink-0 text-blue-600"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <h3 className="mt-8 font-bold text-slate-900">Requirements</h3>

            <ul className="mt-4 space-y-3">
              {job.requirements.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                >
                  <CheckCircle2
                    size={18}
                    className="mt-1 shrink-0 text-blue-600"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Apply & Company Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Interested in this job?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Take the next step in your career and submit your application.
            </p>
            {isSessionPending ? (
              <div className="mt-6 h-12 w-full animate-pulse rounded-xl bg-slate-200" />
            ) : !session?.user ? (
              <div className="mt-6 space-y-3">
                <Link
                  href={`/sign-in?callbackUrl=${encodeURIComponent(`/jobs/${job._id}/apply`)}`}
                  className="block w-full rounded-xl bg-blue-600 py-3.5 text-center font-semibold text-white transition hover:bg-blue-700"
                >
                  Sign in to Apply
                </Link>
                <Link
                  href={`/sign-up?role=jobseeker&callbackUrl=${encodeURIComponent(`/jobs/${job._id}/apply`)}`}
                  className="block w-full rounded-xl border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Create Account to Apply
                </Link>
              </div>
            ) : session.user.role === "jobseeker" || !session.user.role ? (
              <Link
                href={`/jobs/${job._id}/apply`}
                className="mt-6 block w-full rounded-xl bg-blue-600 py-3.5 text-center font-semibold text-white transition hover:bg-blue-700"
              >
                Apply Now
              </Link>
            ) : (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs font-semibold text-amber-800">
                Only jobseeker accounts can submit job applications.
              </div>
            )}

            {isJobseekerOrGuest && !isSessionPending && (
              <button
                type="button"
                onClick={handleToggleSave}
                disabled={saving}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-60"
              >
                {isSaved ? (
                  <BookmarkCheck size={17} className="text-blue-600" />
                ) : (
                  <Bookmark size={17} />
                )}
                {isSaved ? "Saved Job" : "Save Job"}
              </button>
            )}

            <p className="mt-4 text-center text-xs text-slate-400">
              {session?.user
                ? "Make sure your profile and resume are up to date."
                : "Sign in or create an account before applying."}
            </p>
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
        </section>
      </div>
    </main>
  );
};

export default JobDetailsPage;
