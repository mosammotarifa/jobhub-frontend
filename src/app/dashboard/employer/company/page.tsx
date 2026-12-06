"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { deleteCompany, getOptionalMyCompany } from "@/lib/company.service";
import { getEmployerJobs } from "@/lib/job.service";
import type { Company } from "@/types/company.types";
import type { Job } from "@/types/job.types";
import CompanyLogo from "@/components/shared/CompanyLogo";
import ConfirmDeleteModal from "@/components/shared/ConfirmDeleteModal";
import { DetailPageSkeleton } from "@/components/skeletons/PageSkeletons";

export default function MyCompanyPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();

  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeJobs, setActiveJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    if (isSessionPending) return;

    const loadCompanyAndJobs = async () => {
      try {
        setLoading(true);
        setError("");
        const myCompany = await getOptionalMyCompany(session?.user?.id);
        setCompany(myCompany);

        if (myCompany) {
          try {
            const jobSummary = await getEmployerJobs(
              session?.user?.id || myCompany.employerId,
            );
            setJobs(jobSummary.jobs);
            setActiveJobs(jobSummary.activeJobs);
          } catch {
            setJobs([]);
            setActiveJobs(0);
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
  }, [isSessionPending, session?.user?.id]);

  const handleDelete = async () => {
    if (!company) return;

    try {
      setDeleting(true);
      await deleteCompany(company._id);
      setCompany(null);
      setJobs([]);
      setActiveJobs(0);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete company");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return <DetailPageSkeleton />;
  }

  if (error || !company) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Building2 size={34} />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          No Company Profile Yet
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          {error ||
            "Create your company profile to showcase your organization to jobseekers and start publishing job openings."}
        </p>
        <Link
          href="/dashboard/employer/company/create"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Company Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold tracking-wide text-blue-700">
            <Building2 size={14} />
            EMPLOYER WORKSPACE
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Company Profile
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Manage your brand identity, company overview, and active job
            postings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/employer/post-job"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus size={16} />
            Post a Job
          </Link>

          <Link
            href="/dashboard/employer/company/edit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Pencil size={16} />
            Edit
          </Link>

          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={16} />
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {/* Main Company Profile Card */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Gradient Cover */}
        <div className="relative h-44 overflow-hidden bg-gradient-to-r from-slate-900 via-blue-900 to-sky-600 sm:h-56">
          <div className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full border-[32px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-sky-300/15 blur-3xl" />
          <div className="absolute right-6 top-6">
            <Link
              href={`/companies/${company._id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              Public Profile
              <ExternalLink size={13} />
            </Link>
          </div>
        </div>

        <div className="px-6 pb-8 sm:px-10">
          {/* Identity Bar */}
          <div className="-mt-14 flex flex-col justify-between gap-6 sm:-mt-16 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              <CompanyLogo src={company.logo} name={company.name} />

              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {company.industry}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={12} />
                    Verified Organization
                  </span>
                </div>

                <h2 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {company.name}
                </h2>

                <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-500">
                  <MapPin size={16} className="shrink-0 text-blue-600" />
                  {company.location}
                </p>
              </div>
            </div>

            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <Globe size={16} />
                Visit Official Website
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>

          {/* Snapshot Stats Strip */}
          <div className="mt-8 grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Active Openings
              </p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">
                {activeJobs}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Jobs Posted
              </p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">
                {jobs.length}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Primary Industry
              </p>
              <p className="mt-1.5 truncate text-base font-bold text-slate-900">
                {company.industry}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Headquarters
              </p>
              <p className="mt-1.5 truncate text-base font-bold text-slate-900">
                {company.location}
              </p>
            </div>
          </div>

          <div className="my-8 border-t border-slate-100" />

          {/* Main Grid */}
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              {/* About */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  About Us
                </p>
                <h3 className="mt-1.5 text-xl font-bold text-slate-900">
                  Organization Overview
                </h3>
                <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-600">
                  {company.description}
                </p>
              </div>

              {/* Company Job Openings */}
              <div className="border-t border-slate-100 pt-8">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Posted Job Openings
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Roles published under {company.name}.
                    </p>
                  </div>
                  <Link
                    href="/dashboard/employer/jobs"
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Manage all →
                  </Link>
                </div>

                {jobs.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                    <BriefcaseBusiness
                      size={28}
                      className="mx-auto text-slate-400"
                    />
                    <p className="mt-3 text-sm font-semibold text-slate-800">
                      No jobs posted yet for {company.name}
                    </p>
                    <Link
                      href="/dashboard/employer/post-job"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Plus size={15} />
                      Post Your First Job
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {jobs.slice(0, 4).map((job) => (
                      <div
                        key={job._id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-slate-50/70 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-semibold text-slate-900">
                              {job.title}
                            </p>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                job.status === "active"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {job.status}
                            </span>
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="capitalize">
                              {job.jobType.replace("-", " ")}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays size={12} />
                              {new Date(job.deadline).toLocaleDateString()}
                            </span>
                            <span>•</span>
                            <span className="font-semibold text-slate-700">
                              ৳{job.salary.min.toLocaleString()}–৳
                              {job.salary.max.toLocaleString()}
                            </span>
                          </p>
                        </div>

                        <Link
                          href={`/dashboard/employer/applications/${job._id}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                        >
                          Applications
                          <ArrowUpRight size={14} />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Details */}
            <aside className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6">
                <h3 className="text-base font-bold text-slate-900">
                  Company Details
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Organization metadata
                </p>

                <div className="mt-6 space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Industry
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-slate-700">
                      {company.industry}
                    </p>
                  </div>

                  <div className="border-t border-slate-200" />

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Location
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                      <MapPin size={16} className="shrink-0 text-blue-600" />
                      {company.location}
                    </p>
                  </div>

                  <div className="border-t border-slate-200" />

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Hiring Status
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-emerald-700">
                      {activeJobs > 0
                        ? `Actively hiring (${activeJobs} open)`
                        : "Ready to post openings"}
                    </p>
                  </div>

                  {company.website && (
                    <>
                      <div className="border-t border-slate-200" />

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Official Website
                        </p>
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                        >
                          <Globe size={16} />
                          {company.website.replace(/^https?:\/\//, "")}
                        </a>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        loading={deleting}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
