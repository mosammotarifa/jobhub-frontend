"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Globe,
  MapPin,
  Search,
  Trash2,
} from "lucide-react";
import { deleteCompany, getCompanies } from "@/lib/company.service";
import type { Company } from "@/types/company.types";
import CompanyCover from "@/components/shared/CompanyCover";
import CompanyLogo from "@/components/shared/CompanyLogo";
import ConfirmDeleteModal from "@/components/shared/ConfirmDeleteModal";
import { CompanyCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getCompanies();
        setCompanies(response.companies ?? []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load companies.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCompanies();
  }, []);

  const filteredCompanies = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return companies;

    return companies.filter(
      (company) =>
        company.name.toLowerCase().includes(query) ||
        company.industry.toLowerCase().includes(query) ||
        company.location.toLowerCase().includes(query),
    );
  }, [companies, search]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setError("");
      setActionMessage("");
      await deleteCompany(deleteTarget._id);
      setCompanies((prev) =>
        prev.filter((item) => item._id !== deleteTarget._id),
      );
      setActionMessage(`"${deleteTarget.name}" was removed.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete company.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Admin Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Manage Companies
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review employer organizations registered on JobHub and moderate
            profiles.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-5 py-3">
          <Building2 size={20} className="text-purple-600" />
          <div className="text-sm">
            <span className="font-bold text-slate-900">{companies.length}</span>{" "}
            <span className="text-slate-500">companies</span>
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company name, industry, or location..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <CompanyCardSkeletonGrid count={4} columns="2" />
      ) : filteredCompanies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Building2 size={36} className="mx-auto text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No matching companies found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search query.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredCompanies.map((company) => (
            <article
              key={company._id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md"
            >
              <div>
                <CompanyCover
                  src={company.coverImage}
                  name={company.name}
                  heightClass="h-24"
                />

                <div className="px-6 pt-5">
                  <div className="flex items-center gap-3.5">
                    <CompanyLogo
                      src={company.logo}
                      name={company.name}
                      sizeClass="size-14 shrink-0"
                      iconSize={22}
                      className="border-2 border-slate-100 shadow-sm"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold text-slate-900">
                        {company.name}
                      </h2>
                      <p className="text-xs font-semibold text-blue-600">
                        {company.industry}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
                    {company.description}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-slate-400" />
                      {company.location}
                    </p>
                    {company.website && (
                      <p className="flex items-center gap-1.5">
                        <Globe size={14} className="text-slate-400" />
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-blue-600 hover:underline"
                        >
                          {company.website}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mx-6 mt-6 flex items-center justify-between border-t border-slate-100 py-4">
                <Link
                  href={`/companies/${company._id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Public Profile
                  <ArrowUpRight size={15} />
                </Link>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(company)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget ? `Delete "${deleteTarget.name}"?` : "Delete company?"
        }
        description="This action cannot be undone. This company profile will be permanently deleted."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
