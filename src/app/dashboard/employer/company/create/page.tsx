
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, CheckCircle2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  createCompany,
  getOptionalMyCompany,
  type CreateCompanyData,
} from "@/lib/company.service";
import type { Company } from "@/types/company.types";
import CompanyCover from "@/components/shared/CompanyCover";
import { FormPageSkeleton } from "@/components/skeletons/PageSkeletons";

export default function CreateCompanyPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();

  const [existingCompany, setExistingCompany] = useState<Company | null>(null);
  const [checkingExisting, setCheckingExisting] = useState(true);

  const [formData, setFormData] = useState<CreateCompanyData>({
    name: "",
    description: "",
    industry: "",
    website: "",
    location: "",
    logo: "",
    coverImage: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isSessionPending) return;

    const checkExistingCompany = async () => {
      try {
        setCheckingExisting(true);
        const company = await getOptionalMyCompany(session?.user?.id);
        setExistingCompany(company);
      } catch {
        setExistingCompany(null);
      } finally {
        setCheckingExisting(false);
      }
    };

    checkExistingCompany();
  }, [isSessionPending, session?.user?.id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (existingCompany) {
        setError(
          "You already have a company profile. One user or employer cannot create more than one company.",
        );
        return;
      }

      const currentCompany = await getOptionalMyCompany(session?.user?.id);
      if (currentCompany) {
        setExistingCompany(currentCompany);
        setError(
          "You already have a company profile. One user or employer cannot create more than one company.",
        );
        return;
      }

      const trimmedCover = formData.coverImage?.trim();
      const response = await createCompany({
        ...formData,
        coverImage: trimmedCover || undefined,
      });

      setSuccess(response.message);

      setTimeout(() => {
        router.push("/dashboard/employer/company");
        router.refresh();
      }, 1000);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create company profile.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <Link
          href="/dashboard/employer/company"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Company Profile
        </Link>

        <div className="mt-5 flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Building2 size={28} />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">
          Create Your Company Profile
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Introduce your company to talented jobseekers and help them
          discover opportunities with your organization.
        </p>
      </div>

      {checkingExisting ? (
        <FormPageSkeleton />
      ) : existingCompany ? (
        <div className="rounded-2xl border border-blue-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <CheckCircle2 size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Company Profile Already Exists
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            One user or employer cannot create more than one company. You
            already manage{" "}
            <span className="font-semibold text-slate-800">
              {existingCompany.name}
            </span>
            , and you can post multiple jobs under this company.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/employer/company"
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              View My Company
            </Link>
            <Link
              href="/dashboard/employer/company/edit"
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Edit Company
            </Link>
            <Link
              href="/dashboard/employer/post-job"
              className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              Post a Job
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Company Name *
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g. Tech Solutions Ltd"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Company Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Tell jobseekers about your company..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Industry *
              </label>
              <input
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                required
                placeholder="e.g. Information Technology"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Location *
              </label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="e.g. Dhaka, Bangladesh"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Company Website
            </label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://example.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Company Logo URL
            </label>
            <input
              type="url"
              name="logo"
              value={formData.logo}
              onChange={handleChange}
              placeholder="https://example.com/logo.png"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Company Cover Image URL
              <span className="ml-1 font-normal text-slate-400">
                (Optional)
              </span>
            </label>
            <input
              type="url"
              name="coverImage"
              value={formData.coverImage ?? ""}
              onChange={handleChange}
              placeholder="https://example.com/cover.jpg"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {formData.coverImage?.trim() && (
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                <CompanyCover
                  src={formData.coverImage}
                  name={formData.name || "Company"}
                  heightClass="h-32 sm:h-40"
                />
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Company..." : "Create Company Profile"}
          </button>
        </form>
      )}
    </div>
  );
}
