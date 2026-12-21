"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  Mail,
  UserRound,
  Users,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getEmployerJobs } from "@/lib/job.service";
import {
  getApplicantProfiles,
  getJobApplications,
  updateApplicationStatus,
  type ApplicantProfile,
  type MyApplicationsResponse,
} from "@/lib/application.service";
import type { Job } from "@/types/job.types";
import { ApplicationCardSkeletonList } from "@/components/skeletons/PageSkeletons";
import ApplicantProfileModal from "@/components/dashboard/ApplicantProfileModal";

type ApplicationWithJob = MyApplicationsResponse["applications"][number] & {
  jobTitle: string;
};

const statusBadgeClasses: Record<string, string> = {
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  reviewing: "bg-blue-50 text-blue-700",
  shortlisted: "bg-purple-50 text-purple-700",
  pending: "bg-amber-50 text-amber-700",
};

export default function EmployerAllApplicationsPage() {
  const { data: session, isPending: isSessionPending } = useSession();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<ApplicationWithJob[]>([]);
  const [applicantProfiles, setApplicantProfiles] = useState<
    Record<string, ApplicantProfile>
  >({});
  const [selectedApplication, setSelectedApplication] =
    useState<ApplicationWithJob | null>(null);
  const [selectedJobId, setSelectedJobId] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (isSessionPending) return;

    const loadAllApplications = async () => {
      try {
        setLoading(true);
        setError("");
        const { jobs: employerJobs } = await getEmployerJobs(session?.user?.id);
        setJobs(employerJobs);

        const validJobs = employerJobs.filter((job) => Boolean(job?._id));
        const results = await Promise.allSettled(
          validJobs.map(async (job) => {
            const response = await getJobApplications(job._id);
            return (response.applications ?? []).map((application) => ({
              ...application,
              jobTitle: job.title,
            }));
          }),
        );

        const merged = results.flatMap((result) =>
          result.status === "fulfilled" ? result.value : [],
        );
        setApplications(merged);

        const applicantIds = Array.from(
          new Set(merged.map((app) => app.applicantId).filter(Boolean)),
        );
        if (applicantIds.length > 0) {
          const profiles = await getApplicantProfiles(applicantIds);
          setApplicantProfiles(profiles);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load applications.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadAllApplications();
  }, [isSessionPending, session?.user?.id]);

  const filteredApplications = useMemo(() => {
    if (selectedJobId === "all") return applications;
    return applications.filter((app) => app.jobId === selectedJobId);
  }, [applications, selectedJobId]);

  const handleStatusChange = async (
    applicationId: string,
    status: "reviewing" | "accepted" | "rejected",
  ) => {
    try {
      setActionError("");
      await updateApplicationStatus(applicationId, { status });
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId ? { ...app, status } : app,
        ),
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to update application status.",
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Employer Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            All Applications
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review candidates across all of your job postings, view profiles,
            and update hiring status.
          </p>
        </div>

        <Link
          href="/dashboard/employer/jobs"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <BriefcaseBusiness size={18} />
          Manage Jobs
        </Link>
      </section>

      {/* Filter & Summary */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Showing Applications
            </p>
            {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {loading ? (
              <div className="mt-1 h-7 w-12 animate-pulse rounded-lg bg-slate-200" />
            ) : (
              <p className="text-xl font-bold text-slate-900">
                {filteredApplications.length}
              </p>
            )}
          </div>
        </div>

        <div className="sm:w-72">
          <label
            htmlFor="job-filter"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
          >
            Filter by Job
          </label>
          <select
            id="job-filter"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All Jobs ({applications.length})</option>
            {jobs.map((job) => (
              <option key={job._id} value={job._id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      </section>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {loading ? (
        <ApplicationCardSkeletonList count={3} />
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <FileText size={28} />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No applications found
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
            {jobs.length === 0
              ? "Post your first job opening to start receiving candidate applications."
              : "Applications from jobseekers will appear here once candidates apply."}
          </p>
          {jobs.length === 0 && (
            <Link
              href="/dashboard/employer/post-job"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Post a Job
              <ArrowUpRight size={17} />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredApplications.map((application, index) => {
            const profile = applicantProfiles[application.applicantId];

            return (
              <article
                key={application._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-7"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    {profile?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={profile.image}
                        alt={profile.name}
                        className="size-12 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-600">
                        {profile?.name
                          ? profile.name.charAt(0).toUpperCase()
                          : `#${index + 1}`}
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Application #{index + 1}
                        </span>
                        <span className="text-slate-300">•</span>
                        <Link
                          href={`/dashboard/employer/applications/${application.jobId}`}
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          {application.jobTitle}
                        </Link>
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-slate-900">
                        {profile?.name ?? "Jobseeker Application"}
                      </h2>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {profile?.email ? (
                          <span className="inline-flex items-center gap-1">
                            <Mail size={12} />
                            {profile.email}
                          </span>
                        ) : (
                          <span>ID: {application._id}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {profile && (
                      <button
                        type="button"
                        onClick={() => setSelectedApplication(application)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <UserRound size={14} />
                        View Profile
                      </button>
                    )}

                    <span
                      className={`w-fit rounded-full px-4 py-1.5 text-xs font-bold capitalize ${
                        statusBadgeClasses[application.status] ??
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {application.status}
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Resume / CV
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Review the candidate&apos;s resume.
                    </p>
                  </div>

                  <a
                    href={application.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 sm:mt-0"
                  >
                    View Resume
                    <ArrowUpRight size={16} />
                  </a>
                </div>

                <div className="mt-5">
                  <h3 className="text-sm font-bold text-slate-800">
                    Cover Letter
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                    {application.coverLetter}
                  </p>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-end">
                  <div>
                    <label
                      htmlFor={`status-${application._id}`}
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Manage Application Status
                    </label>
                    <select
                      id={`status-${application._id}`}
                      value={application.status}
                      onChange={(e) =>
                        handleStatusChange(
                          application._id,
                          e.target.value as
                            | "reviewing"
                            | "accepted"
                            | "rejected",
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  <Link
                    href={`/dashboard/employer/applications/${application.jobId}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Open Job Applications
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ApplicantProfileModal
        applicant={
          selectedApplication
            ? (applicantProfiles[selectedApplication.applicantId] ?? null)
            : null
        }
        resumeUrl={selectedApplication?.resume}
        coverLetter={selectedApplication?.coverLetter}
        jobTitle={selectedApplication?.jobTitle}
        appliedAt={selectedApplication?.createdAt}
        onClose={() => setSelectedApplication(null)}
      />
    </div>
  );
}
