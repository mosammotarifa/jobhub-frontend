"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Mail, UserRound } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getEmployerJobs } from "@/lib/job.service";
import {
  getApplicantProfiles,
  getJobApplications,
  updateApplicationStatus,
  type ApplicantProfile,
  type MyApplicationsResponse,
} from "@/lib/application.service";
import { ApplicationCardSkeletonList } from "@/components/skeletons/PageSkeletons";
import ApplicantProfileModal from "@/components/dashboard/ApplicantProfileModal";

const EmployerApplicationsPage = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const { data: session, isPending: isSessionPending } = useSession();

  const [jobTitle, setJobTitle] = useState("");
  const [applications, setApplications] = useState<
    MyApplicationsResponse["applications"]
  >([]);
  const [applicantProfiles, setApplicantProfiles] = useState<
    Record<string, ApplicantProfile>
  >({});
  const [selectedApplication, setSelectedApplication] = useState<
    MyApplicationsResponse["applications"][number] | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [notAuthorized, setNotAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (isSessionPending) return;

    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");
        setNotAuthorized(false);

        const { jobs } = await getEmployerJobs(session?.user?.id);
        const ownedJob = jobs.find((item) => item._id === jobId);

        if (!ownedJob) {
          setNotAuthorized(true);
          return;
        }

        setJobTitle(ownedJob.title);

        const data = await getJobApplications(jobId);
        const loadedApps = data.applications ?? [];
        setApplications(loadedApps);

        const applicantIds = Array.from(
          new Set(loadedApps.map((app) => app.applicantId).filter(Boolean)),
        );
        if (applicantIds.length > 0) {
          const profiles = await getApplicantProfiles(applicantIds);
          setApplicantProfiles(profiles);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load applications.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [jobId, isSessionPending, session?.user?.id]);

  const handleStatusChange = async (
    applicationId: string,
    status: "reviewing" | "accepted" | "rejected",
  ) => {
    try {
      setActionError("");
      await updateApplicationStatus(applicationId, { status });

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          application._id === applicationId
            ? { ...application, status }
            : application,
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
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/dashboard/employer/applications"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            All Applications
          </Link>
          <span className="text-slate-300">•</span>
          <Link
            href="/dashboard/employer/jobs"
            className="text-sm font-semibold text-slate-500 transition hover:text-blue-600"
          >
            My Jobs
          </Link>
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-blue-600">
          Employer Workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {jobTitle ? `Applications for ${jobTitle}` : "Job Applications"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Review candidates, inspect applicant profiles, and manage their
          application status.
        </p>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {loading ? (
        <ApplicationCardSkeletonList count={3} />
      ) : notAuthorized ? (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle size={28} />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Job Not Found or Access Denied
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            You can only view applications for jobs created by your employer
            account.
          </p>
          <Link
            href="/dashboard/employer/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to My Jobs
          </Link>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
          {error}
        </div>
      ) : (
        <>
          {/* Application Count */}
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Applications Received
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {applications.length}
            </p>
          </div>

          {/* Empty State */}
          {applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                📄
              </div>
              <h2 className="mt-5 text-xl font-bold text-slate-900">
                No applications yet
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Applications from jobseekers will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {applications.map((application, index) => {
                const profile = applicantProfiles[application.applicantId];

                return (
                  <article
                    key={application._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-7"
                  >
                    {/* Card Header */}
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
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Application #{index + 1}
                          </p>
                          <h2 className="mt-1 text-lg font-bold text-slate-900">
                            {profile?.name ?? "Jobseeker Application"}
                          </h2>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {profile?.email ? (
                              <span className="inline-flex items-center gap-1">
                                <Mail size={12} />
                                {profile.email}
                              </span>
                            ) : (
                              `ID: ${application._id}`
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
                          className={`w-fit rounded-full px-4 py-2 text-xs font-bold capitalize ${
                            application.status === "accepted"
                              ? "bg-emerald-50 text-emerald-700"
                              : application.status === "rejected"
                                ? "bg-red-50 text-red-700"
                                : application.status === "reviewing"
                                  ? "bg-blue-50 text-blue-700"
                                  : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {application.status}
                        </span>
                      </div>
                    </div>

                    {/* Resume */}
                    <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex sm:items-center sm:justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-800">
                          Resume / CV
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Review the candidate&apos;s resume.
                        </p>
                      </div>

                      <a
                        href={application.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 sm:mt-0"
                      >
                        View Resume ↗
                      </a>
                    </div>

                    {/* Cover Letter */}
                    <div className="mt-6">
                      <h3 className="text-sm font-bold text-slate-800">
                        Cover Letter
                      </h3>
                      <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-7 text-slate-600">
                        {application.coverLetter}
                      </p>
                    </div>

                    {/* Status Update */}
                    <div className="mt-6 border-t border-slate-100 pt-6">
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
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-72"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>

                      <p className="mt-2 text-xs text-slate-400">
                        Update the status to notify the jobseeker of their
                        application progress.
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <ApplicantProfileModal
        applicant={
          selectedApplication
            ? (applicantProfiles[selectedApplication.applicantId] ?? null)
            : null
        }
        resumeUrl={selectedApplication?.resume}
        coverLetter={selectedApplication?.coverLetter}
        jobTitle={jobTitle}
        appliedAt={selectedApplication?.createdAt}
        onClose={() => setSelectedApplication(null)}
      />
    </div>
  );
};

export default EmployerApplicationsPage;
