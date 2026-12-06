"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness, FileText, Send } from "lucide-react";
import { createApplication } from "@/lib/application.service";
import { getJobById } from "@/lib/job.service";
import type { Job } from "@/types/job.types";

export default function JobseekerApplyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [job, setJob] = useState<Job | null>(null);
  const [resume, setResume] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadJob = async () => {
      try {
        const res = await getJobById(id);
        setJob(res.job);
      } catch {
        setJob(null);
      }
    };

    loadJob();
  }, [id]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await createApplication({
        jobId: id,
        resume: resume.trim(),
        coverLetter: coverLetter.trim(),
      });

      setSuccess(response.message || "Application submitted successfully!");
      setTimeout(() => {
        router.push("/dashboard/jobseeker/applications");
        router.refresh();
      }, 800);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit application.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <Link
          href={`/dashboard/jobseeker/jobs/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Job Details
        </Link>

        <div className="mt-5 flex items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Job Application
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {job ? `Apply for ${job.title}` : "Apply for this Job"}
            </h1>
            {job && (
              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <BriefcaseBusiness size={13} />
                {job.categoryName} • {job.location}
              </p>
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label
            htmlFor="resume"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Resume URL *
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
            Provide a shareable link to your resume (Google Drive, PDF link, or
            portfolio).
          </p>
        </div>

        <div>
          <label
            htmlFor="coverLetter"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Cover Letter *
          </label>
          <textarea
            id="coverLetter"
            required
            rows={7}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Introduce yourself and explain why you are a great fit for this position..."
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            href={`/dashboard/jobseeker/jobs/${id}`}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Send size={16} />
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </form>
    </div>
  );
}
