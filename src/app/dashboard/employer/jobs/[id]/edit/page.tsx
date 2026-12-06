"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, BriefcaseBusiness, Save } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  getEmployerJobs,
  updateJob,
  type CreateJobData,
} from "@/lib/job.service";
import { getCategories, type Category } from "@/lib/category.service";
import { FormPageSkeleton } from "@/components/skeletons/PageSkeletons";

const JOB_TYPES: { value: CreateJobData["jobType"]; label: string }[] = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "remote", label: "Remote" },
  { value: "internship", label: "Internship" },
  { value: "contract", label: "Contract" },
];

function parseLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function EditEmployerJobPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState<CreateJobData["jobType"]>("full-time");
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [requirementsText, setRequirementsText] = useState("");
  const [responsibilitiesText, setResponsibilitiesText] = useState("");
  const [deadline, setDeadline] = useState("");

  const [loading, setLoading] = useState(true);
  const [notAuthorized, setNotAuthorized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isSessionPending) return;

    const loadJobData = async () => {
      try {
        setLoading(true);
        setError("");
        setNotAuthorized(false);

        const [employerJobsRes, categoriesRes] = await Promise.allSettled([
          getEmployerJobs(session?.user?.id),
          getCategories(),
        ]);

        if (categoriesRes.status === "fulfilled") {
          setCategories(categoriesRes.value.categories ?? []);
        }

        if (employerJobsRes.status === "rejected") {
          throw employerJobsRes.reason;
        }

        const ownedJob = employerJobsRes.value.jobs.find(
          (item) => item._id === id,
        );

        if (!ownedJob) {
          setNotAuthorized(true);
          return;
        }

        setTitle(ownedJob.title);
        setDescription(ownedJob.description);
        setCategoryId(ownedJob.categoryId);
        setLocation(ownedJob.location);
        setJobType(
          (JOB_TYPES.some((t) => t.value === ownedJob.jobType)
            ? ownedJob.jobType
            : "full-time") as CreateJobData["jobType"],
        );
        setMinSalary(String(ownedJob.salary.min));
        setMaxSalary(String(ownedJob.salary.max));
        setRequirementsText((ownedJob.requirements ?? []).join("\n"));
        setResponsibilitiesText((ownedJob.responsibilities ?? []).join("\n"));

        const parsedDate = new Date(ownedJob.deadline);
        if (!Number.isNaN(parsedDate.getTime())) {
          setDeadline(parsedDate.toISOString().slice(0, 10));
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load job details.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadJobData();
  }, [id, isSessionPending, session?.user?.id]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const min = Number(minSalary);
    const max = Number(maxSalary);

    if (Number.isNaN(min) || Number.isNaN(max) || min < 0 || max < min) {
      setError("Maximum salary must be greater than or equal to minimum salary.");
      return;
    }

    const requirements = parseLines(requirementsText);
    const responsibilities = parseLines(responsibilitiesText);

    if (requirements.length === 0 || responsibilities.length === 0) {
      setError("Please add at least one requirement and one responsibility.");
      return;
    }

    if (!categoryId) {
      setError("Please select a job category.");
      return;
    }

    const parsedDeadline = new Date(`${deadline}T23:59:59.999Z`);
    if (!deadline || Number.isNaN(parsedDeadline.getTime())) {
      setError("Please select a valid application deadline.");
      return;
    }

    try {
      setSaving(true);
      const response = await updateJob(id, {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        location: location.trim(),
        jobType,
        salary: { min, max },
        requirements,
        responsibilities,
        deadline: parsedDeadline.toISOString(),
      });

      setSuccess(response.message || "Job posting updated successfully!");
      setTimeout(() => {
        router.push("/dashboard/employer/jobs");
        router.refresh();
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update job posting.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <FormPageSkeleton />;
  }

  if (notAuthorized) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle size={28} />
        </div>
        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Job Posting Unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This job posting was not found or does not belong to your employer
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
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <Link
            href="/dashboard/employer/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to My Jobs
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-blue-600">
            Employer Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Edit Job Posting
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Update job details, requirements, or application deadline.
          </p>
        </div>

        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <BriefcaseBusiness size={28} />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label
            htmlFor="title"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Job Title *
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="categoryId"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Category *
            </label>
            <select
              id="categoryId"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="jobType"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Job Type *
            </label>
            <select
              id="jobType"
              value={jobType}
              onChange={(e) =>
                setJobType(e.target.value as CreateJobData["jobType"])
              }
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {JOB_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="location"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Location *
            </label>
            <input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="deadline"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Application Deadline *
            </label>
            <input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="minSalary"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Minimum Salary (৳) *
            </label>
            <input
              id="minSalary"
              type="number"
              min={0}
              value={minSalary}
              onChange={(e) => setMinSalary(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="maxSalary"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Maximum Salary (৳) *
            </label>
            <input
              id="maxSalary"
              type="number"
              min={0}
              value={maxSalary}
              onChange={(e) => setMaxSalary(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Job Description *
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="requirements"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Requirements *{" "}
              <span className="font-normal text-slate-400">(one per line)</span>
            </label>
            <textarea
              id="requirements"
              rows={5}
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="responsibilities"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Responsibilities *{" "}
              <span className="font-normal text-slate-400">(one per line)</span>
            </label>
            <textarea
              id="responsibilities"
              rows={5}
              value={responsibilitiesText}
              onChange={(e) => setResponsibilitiesText(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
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
            href="/dashboard/employer/jobs"
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
