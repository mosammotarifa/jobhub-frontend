"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  PlusCircle,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getOptionalMyCompany } from "@/lib/company.service";
import { createJob, type CreateJobData } from "@/lib/job.service";
import { getCategories, type Category } from "@/lib/category.service";
import type { Company } from "@/types/company.types";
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

export default function PostJobPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();

  const [company, setCompany] = useState<Company | null>(null);
  const [checkingCompany, setCheckingCompany] = useState(true);
  const [companyCheckError, setCompanyCheckError] = useState("");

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

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isSessionPending) return;

    const loadInitialData = async () => {
      try {
        setCheckingCompany(true);
        setCompanyCheckError("");

        const [companyResult, categoriesResult] = await Promise.allSettled([
          getOptionalMyCompany(session?.user?.id),
          getCategories(),
        ]);

        if (companyResult.status === "fulfilled") {
          setCompany(companyResult.value);
        } else {
          setCompany(null);
          setCompanyCheckError(
            companyResult.reason instanceof Error
              ? companyResult.reason.message
              : "Unable to verify your company profile.",
          );
        }

        if (categoriesResult.status === "fulfilled") {
          setCategories(categoriesResult.value.categories ?? []);
        }
      } finally {
        setCheckingCompany(false);
        setLoadingCategories(false);
      }
    };

    loadInitialData();
  }, [isSessionPending, session?.user?.id]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!company) {
      setError("You must create a company profile before posting a job.");
      return;
    }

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

    if (parsedDeadline.getTime() <= Date.now()) {
      setError("Application deadline must be a future date.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await createJob({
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

      setSuccess(response.message || "Job posted successfully!");
      setTimeout(() => {
        router.push("/dashboard/employer/jobs");
        router.refresh();
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to publish job posting.",
      );
    } finally {
      setSubmitting(false);
    }
  };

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
            Post a New Job
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Publish a job opening to reach qualified candidates.
          </p>
          {company && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Building2 size={14} />
              Posting for {company.name} ({company.location})
            </div>
          )}
        </div>

        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <BriefcaseBusiness size={28} />
        </div>
      </div>

      {checkingCompany ? (
        <FormPageSkeleton />
      ) : !company ? (
        <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertCircle size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Company Profile Required
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {companyCheckError ||
              "You cannot post a job without a company profile. Create your company first—once set up, you can post as many jobs as you need for your company."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/employer/company/create"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Building2 size={17} />
              Create Company Profile
            </Link>
            <Link
              href="/dashboard/employer"
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      ) : (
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
            placeholder="e.g. Senior Frontend Developer"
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
              disabled={loadingCategories}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">
                {loadingCategories ? "Loading categories..." : "Select a category"}
              </option>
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
              placeholder="e.g. Dhaka, Bangladesh"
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
              placeholder="e.g. 40000"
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
              placeholder="e.g. 70000"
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
            placeholder="Describe the role, team, and expectations..."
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
              placeholder={"3+ years experience with React\nTypeScript proficiency\nREST API integration"}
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
              placeholder={"Build scalable frontend features\nCollaborate with product and design\nReview pull requests"}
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
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
          >
            <PlusCircle size={18} />
            {submitting ? "Publishing..." : "Publish Job"}
          </button>
        </div>
      </form>
      )}
    </div>
  );
}
