
"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2 } from "lucide-react";
import { getMyCompany, updateCompany } from "@/lib/company.service";
import type { Company } from "@/types/company.types";
import CompanyCover from "@/components/shared/CompanyCover";
import { FormPageSkeleton } from "@/components/skeletons/PageSkeletons";

interface CompanyFormData {
  name: string;
  description: string;
  industry: string;
  location: string;
  website: string;
  logo: string;
  coverImage: string;
}

export default function EditCompanyPage() {
  const router = useRouter();

  const [company, setCompany] = useState<Company | null>(null);
  const [formData, setFormData] = useState<CompanyFormData>({
    name: "",
    description: "",
    industry: "",
    location: "",
    website: "",
    logo: "",
    coverImage: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const response = await getMyCompany();
        const data = response.company;

        setCompany(data);
        setFormData({
          name: data.name,
          description: data.description,
          industry: data.industry,
          location: data.location,
          website: data.website || "",
          logo: data.logo || "",
          coverImage: data.coverImage || "",
        });
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load company",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCompany();
  }, []);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!company) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const trimmedCover = formData.coverImage.trim();
      const payload = {
        name: formData.name,
        description: formData.description,
        industry: formData.industry,
        location: formData.location,
        website: formData.website,
        logo: formData.logo,
        ...(trimmedCover || company.coverImage
          ? { coverImage: trimmedCover }
          : {}),
      };

      await updateCompany(company._id, payload);

      setSuccess("Company profile updated successfully!");

      setTimeout(() => {
        router.push("/dashboard/employer/company");
        router.refresh();
      }, 1000);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update company",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <FormPageSkeleton />;
  }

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
          Edit Your Company Profile
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Keep your company information up to date so jobseekers can learn
          more about your organization.
        </p>
      </div>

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
              value={formData.coverImage}
              onChange={handleChange}
              placeholder="https://example.com/cover.jpg"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {formData.coverImage.trim() && (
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
            disabled={saving || !company}
            className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </form>
    </div>
  );
}
