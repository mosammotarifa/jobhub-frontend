
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Globe, MapPin, Search } from "lucide-react";
import { getCompanies } from "@/lib/company.service";
import type { Company } from "@/types/company.types";
import CompanyLogo from "@/components/shared/CompanyLogo";
import CompanyCover from "@/components/shared/CompanyCover";
import RequireRole from "@/components/auth/RequireRole";
import { CompanyCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const fetchCompanies = async () => {
      try {
        const response = await getCompanies();

        if (!ignore) {
          setCompanies(response.companies);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load companies.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchCompanies();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const industries = useMemo(() => {
    const unique = Array.from(
      new Set(companies.map((c) => c.industry).filter(Boolean)),
    );
    return unique.slice(0, 8);
  }, [companies]);

  const filteredCompanies = useMemo(() => {
    const query = search.trim().toLowerCase();
    return companies.filter((company) => {
      const matchesIndustry =
        selectedIndustry === "all" || company.industry === selectedIndustry;
      const matchesSearch =
        !query ||
        `${company.name} ${company.industry} ${company.location}`
          .toLowerCase()
          .includes(query);
      return matchesIndustry && matchesSearch;
    });
  }, [companies, search, selectedIndustry]);

  return (
    <RequireRole
      fallback={
        <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <CompanyCardSkeletonGrid count={6} columns="3" />
          </div>
        </main>
      }
    >
      <main className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-blue-950 to-blue-700 px-4 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl">
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
            Discover great workplaces
          </span>

          <h1 className="mt-6 text-4xl font-extrabold sm:text-5xl">
            Explore <span className="text-blue-300">Companies.</span>
          </h1>

          <p className="mt-4 max-w-xl leading-7 text-blue-100">
            Discover companies, learn about their work, and find your next
            career opportunity.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="-mt-20 relative rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-7">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Find Companies
          </h2>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
            <Search size={19} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, industry, or location..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          {industries.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedIndustry("all")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedIndustry === "all"
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                All Industries
              </button>
              {industries.map((industry) => (
                <button
                  key={industry}
                  type="button"
                  onClick={() => setSelectedIndustry(industry)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedIndustry === industry
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {industry}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Discover Companies
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore organizations and learn more about them.
              </p>
            </div>

            {!loading && !error && (
              <span className="text-sm font-medium text-slate-500">
                {filteredCompanies.length} companies found
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="size-14 rounded-xl bg-slate-200" />
                  <div className="mt-5 h-5 w-2/3 rounded bg-slate-200" />
                  <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
                  <div className="mt-5 h-16 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
              <p className="text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError("");
                  setReloadKey((prev) => prev + 1);
                }}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <Building2 size={36} className="mx-auto text-slate-300" />
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No Companies Found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try another search or check back later.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCompanies.map((company) => (
                <article
                  key={company._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                >
                  <CompanyCover
                    src={company.coverImage}
                    name={company.name}
                    heightClass="h-28"
                  />

                  <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
                    <div className="flex items-center justify-between gap-3">
                      <CompanyLogo
                        src={company.logo}
                        name={company.name}
                        sizeClass="size-16 shrink-0"
                        iconSize={28}
                        className="border-2 border-slate-100 shadow-sm"
                      />
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {company.industry}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-slate-900">
                      {company.name}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={14} className="text-blue-600" />
                        {company.location}
                      </span>
                      {company.website && (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Globe size={13} />
                          Website
                        </span>
                      )}
                    </div>

                    <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
                      {company.description}
                    </p>

                    <Link
                      href={`/companies/${company._id}`}
                      className="mt-6 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                      View Company
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
    </RequireRole>
  );
}
