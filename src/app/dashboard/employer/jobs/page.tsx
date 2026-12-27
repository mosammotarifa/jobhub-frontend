"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  ArrowUpRight,
  Pencil,
  Trash2,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  deleteJob,
  getEmployerJobs,
  updateJobStatus,
} from "@/lib/job.service";
import type { Job } from "@/types/job.types";
import { JobCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";
import ConfirmDeleteModal from "@/components/shared/ConfirmDeleteModal";
import Pagination from "@/components/shared/Pagination";

const JOBS_PER_PAGE = 9;

const EmployerJobsPage = () => {
  const { data: session, isPending: isSessionPending } = useSession();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isSessionPending) return;

    const fetchEmployerJobs = async () => {
      try {
        setLoading(true);
        setError("");
        const { jobs: employerJobs } = await getEmployerJobs(session?.user?.id);
        setJobs(employerJobs);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load your jobs.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmployerJobs();
  }, [isSessionPending, session?.user?.id]);

  const handleToggleStatus = async (job: Job) => {
    const nextStatus = job.status === "active" ? "inactive" : "active";

    try {
      setUpdatingId(job._id);
      setActionError("");
      setActionMessage("");
      await updateJobStatus(job._id, nextStatus);
      setJobs((prev) =>
        prev.map((item) =>
          item._id === job._id ? { ...item, status: nextStatus } : item,
        ),
      );
      setActionMessage(`"${job.title}" marked as ${nextStatus}.`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update job status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setActionError("");
      setActionMessage("");
      await deleteJob(deleteTarget._id);
      setJobs((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setActionMessage(`"${deleteTarget.title}" was deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete job.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(jobs.length / JOBS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedJobs = jobs.slice(
    (currentPage - 1) * JOBS_PER_PAGE,
    currentPage * JOBS_PER_PAGE,
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Employer Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Posted Jobs
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage, edit, pause, or delete your job postings and review
            applicants.
          </p>
        </div>

        <Link
          href="/dashboard/employer/post-job"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Post a New Job
        </Link>
      </section>

      {/* Job Statistics */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Posted Jobs
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {jobs.length}
              </h2>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BriefcaseBusiness size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Active Jobs</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {jobs.filter((job) => job.status === "active").length}
              </h2>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <BriefcaseBusiness size={25} />
            </div>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {actionMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {actionMessage}
        </div>
      )}

      {/* Jobs Section */}
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Your Job Listings</h2>
        <span className="text-sm text-slate-500">{jobs.length} total</span>
      </div>

      {loading ? (
        <JobCardSkeletonGrid count={9} columns="3" />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-600">
          {error}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <BriefcaseBusiness size={30} />
          </div>
          <h3 className="mt-5 text-xl font-bold text-slate-900">
            No jobs posted yet
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            Start finding talented candidates by publishing your first job
            opportunity.
          </p>
          <Link
            href="/dashboard/employer/post-job"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Your First Job
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {paginatedJobs.map((job) => (
            <article
              key={job._id}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <BriefcaseBusiness size={23} />
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    job.status === "active"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {job.status}
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900 transition group-hover:text-blue-600">
                {job.title}
              </h3>

              <p className="mt-2 text-sm font-medium text-blue-600">
                {job.categoryName}
              </p>

              <div className="mt-5 space-y-3 text-sm text-slate-500">
                <p className="flex items-center gap-2">
                  <MapPin size={17} className="text-slate-400" />
                  {job.location}
                </p>

                <p className="flex items-center gap-2 capitalize">
                  <BriefcaseBusiness size={17} className="text-slate-400" />
                  {job.jobType.replace("-", " ")}
                </p>

                <p className="flex items-center gap-2">
                  <CalendarDays size={17} className="text-slate-400" />
                  Deadline: {new Date(job.deadline).toLocaleDateString()}
                </p>

                <p className="font-semibold text-slate-800">
                  ৳{job.salary.min.toLocaleString()} – ৳
                  {job.salary.max.toLocaleString()}
                </p>
              </div>

              <div className="mt-auto space-y-3 border-t border-slate-100 pt-5">
                <Link
                  href={`/dashboard/employer/applications/${job._id}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  View Applications
                  <ArrowUpRight size={17} />
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/dashboard/employer/jobs/${job._id}/edit`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Pencil size={14} />
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={updatingId === job._id}
                    onClick={() => handleToggleStatus(job)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    {updatingId === job._id
                      ? "Updating..."
                      : job.status === "active"
                        ? "Pause"
                        : "Activate"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(job)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget ? `Delete "${deleteTarget.title}"?` : "Delete job?"}
        description="This action cannot be undone. This job posting and its active visibility will be permanently removed."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default EmployerJobsPage;
