"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  MapPin,
  BriefcaseBusiness,
  RotateCcw,
} from "lucide-react";
import { getCompanies } from "@/lib/company.service";
import { getJobs } from "@/lib/job.service";
import type { Company } from "@/types/company.types";
import CompanyLogo from "@/components/shared/CompanyLogo";
import CompanyCover from "@/components/shared/CompanyCover";
import { CompanyCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

interface CompanyWithOpenJobs extends Company {
  openPositions: number;
}

const TopCompanies = () => {
  const [companies, setCompanies] = useState<CompanyWithOpenJobs[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    Promise.allSettled([getCompanies(), getJobs({ page: 1, limit: 100 })])
      .then(([companiesRes, jobsRes]) => {
        if (ignore) return;

        if (companiesRes.status === "rejected") {
          throw companiesRes.reason;
        }

        const rawCompanies = companiesRes.value.companies ?? [];
        const jobs =
          jobsRes.status === "fulfilled" ? (jobsRes.value.jobs ?? []) : [];

        const countsByEmployer = jobs.reduce<Record<string, number>>(
          (acc, job) => {
            if (job.employerId && job.status === "active") {
              acc[job.employerId] = (acc[job.employerId] ?? 0) + 1;
            }
            return acc;
          },
          {},
        );

        const enriched = rawCompanies
          .map((company) => ({
            ...company,
            openPositions: countsByEmployer[company.employerId] ?? 0,
          }))
          .sort((a, b) => b.openPositions - a.openPositions)
          .slice(0, 4);

        setCompanies(enriched);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load top companies.",
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  return (
    <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
              Explore Companies
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Top Companies
              <span className="text-blue-600"> Hiring Now</span>
            </h2>

            <p className="mt-4 max-w-xl text-base leading-7 text-gray-600">
              Discover leading companies, explore their opportunities, and find
              the right workplace for your career.
            </p>
          </div>

          <Link
            href="/companies"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Explore All Companies
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Content */}
        <div className="mt-12">
          {loading ? (
            <CompanyCardSkeletonGrid count={4} columns="4" />
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="font-medium text-red-600">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <RotateCcw size={15} />
                Try Again
              </button>
            </div>
          ) : companies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-16 text-center">
              <Building2 className="mx-auto text-slate-400" size={38} />
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No companies registered yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Employers will appear here as soon as they create their company
                profiles.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {companies.map((company) => (
                <div
                  key={company._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
                >
                  <CompanyCover
                    src={company.coverImage}
                    name={company.name}
                    heightClass="h-24"
                  />

                  <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
                    {/* Company Logo */}
                    <div>
                      <CompanyLogo
                        src={company.logo}
                        name={company.name}
                        sizeClass="h-16 w-16"
                        iconSize={28}
                        className="border-2 border-slate-100 shadow-sm"
                      />
                    </div>

                    {/* Company Details */}
                    <h3 className="mt-4 truncate text-lg font-bold text-gray-900">
                      {company.name}
                    </h3>

                    <p className="mt-1.5 truncate text-sm text-gray-500">
                      {company.industry}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin size={16} className="shrink-0 text-blue-600" />
                      <span className="truncate">{company.location}</span>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-sm font-medium text-blue-600">
                      <BriefcaseBusiness size={16} />
                      <span>
                        {company.openPositions} Open{" "}
                        {company.openPositions === 1 ? "Position" : "Positions"}
                      </span>
                    </div>

                    {/* View Company */}
                    <Link
                      href={`/companies/${company._id}`}
                      className="mt-auto pt-6"
                    >
                      <span className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white">
                        View Company
                        <ArrowRight size={16} />
                      </span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TopCompanies;
