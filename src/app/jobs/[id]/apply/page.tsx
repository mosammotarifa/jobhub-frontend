"use client";

import { useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText, Send } from "lucide-react";
import { createApplication } from "@/lib/application.service";
import RequireRole from "@/components/auth/RequireRole";
import { FormPageSkeleton } from "@/components/skeletons/PageSkeletons";

const ApplyJobPage = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resume, setResume] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await createApplication({
        jobId: id,
        resume,
        coverLetter,
      });

      setSuccess(response.message);
      router.push("/dashboard/jobseeker/applications");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to submit application.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-14">
      <RequireRole
        allowedRoles={["jobseeker"]}
        fallback={<FormPageSkeleton />}
      >
        <div className="mx-auto max-w-3xl">
        <Link
          href={`/jobs/${id}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft size={17} />
          Back to job details
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText size={25} />
            </div>

            <h1 className="mt-5 text-3xl font-bold text-slate-900">
              Apply for this Job
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Complete the form below to submit your job application.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label
                htmlFor="resume"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Resume URL
              </label>

              <input
                id="resume"
                type="url"
                required
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="https://example.com/my-resume.pdf"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-400">
                Provide a shareable link to your resume.
              </p>
            </div>

            <div>
              <label
                htmlFor="coverLetter"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Cover Letter
              </label>

              <textarea
                id="coverLetter"
                required
                rows={7}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Introduce yourself and explain why you're suitable for this position..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}

            {success && <p className="text-sm text-green-600">{success}</p>}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700"
            >
              <Send size={18} />
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        </div>
      </div>
      </RequireRole>
    </main>
  );
};

export default ApplyJobPage;
