"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Layers,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getAdminUsers, type AdminUser } from "@/lib/admin.service";
import { getJobs } from "@/lib/job.service";
import { getCompanies } from "@/lib/company.service";
import { getCategories, type Category } from "@/lib/category.service";
import type { Job } from "@/types/job.types";
import type { Company } from "@/types/company.types";

interface AdminOverviewState {
  users: AdminUser[];
  jobs: Job[];
  totalJobs: number;
  companies: Company[];
  totalCompanies: number;
  categories: Category[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverviewState>({
    users: [],
    jobs: [],
    totalJobs: 0,
    companies: [],
    totalCompanies: 0,
    categories: [],
  });
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    const loadOverview = async () => {
      try {
        setLoading(true);
        setWarning("");

        const [usersRes, jobsRes, companiesRes, categoriesRes] =
          await Promise.allSettled([
            getAdminUsers(),
            getJobs({ page: 1, limit: 100 }),
            getCompanies(),
            getCategories(),
          ]);

        const warnings: string[] = [];

        const users =
          usersRes.status === "fulfilled" ? usersRes.value.users : [];
        if (usersRes.status === "rejected") {
          warnings.push("users");
        }

        const jobs =
          jobsRes.status === "fulfilled" ? (jobsRes.value.jobs ?? []) : [];
        const totalJobs =
          jobsRes.status === "fulfilled"
            ? (jobsRes.value.totalJobs ?? jobs.length)
            : 0;
        if (jobsRes.status === "rejected") {
          warnings.push("jobs");
        }

        const companies =
          companiesRes.status === "fulfilled"
            ? (companiesRes.value.companies ?? [])
            : [];
        const totalCompanies =
          companiesRes.status === "fulfilled"
            ? (companiesRes.value.totalCompanies ?? companies.length)
            : 0;
        if (companiesRes.status === "rejected") {
          warnings.push("companies");
        }

        const categories =
          categoriesRes.status === "fulfilled"
            ? (categoriesRes.value.categories ?? [])
            : [];

        if (warnings.length > 0) {
          setWarning(
            `Some platform metrics (${warnings.join(", ")}) could not be loaded right now.`,
          );
        }

        setData({
          users,
          jobs,
          totalJobs,
          companies,
          totalCompanies,
          categories,
        });
      } finally {
        setLoading(false);
      }
    };

    loadOverview();
  }, []);

  const activeJobsCount = data.jobs.filter(
    (job) => job.status === "active",
  ).length;
  const employerCount = data.users.filter((u) => u.role === "employer").length;
  const jobseekerCount = data.users.filter(
    (u) => u.role === "jobseeker",
  ).length;
  const adminCount = data.users.filter((u) => u.role === "admin").length;
  const totalUsers = data.users.length;

  const statCards = [
    {
      title: "Total Users",
      value: totalUsers,
      subtitle: `${employerCount} employers • ${jobseekerCount} seekers`,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      href: "/dashboard/admin/users",
    },
    {
      title: "Total Jobs",
      value: data.totalJobs || data.jobs.length,
      subtitle: `${activeJobsCount} currently active`,
      icon: BriefcaseBusiness,
      color: "bg-emerald-50 text-emerald-600",
      href: "/dashboard/admin/jobs",
    },
    {
      title: "Registered Companies",
      value: data.totalCompanies || data.companies.length,
      subtitle: "Verified employer profiles",
      icon: Building2,
      color: "bg-purple-50 text-purple-600",
      href: "/dashboard/admin/companies",
    },
    {
      title: "Job Categories",
      value: data.categories.length,
      subtitle: "Active hiring sectors",
      icon: Layers,
      color: "bg-amber-50 text-amber-600",
      href: "/dashboard/admin/categories",
    },
  ];

  const roleBreakdown = [
    {
      label: "Job Seekers",
      count: jobseekerCount,
      barColor: "bg-blue-600",
      badgeColor: "bg-blue-50 text-blue-700",
    },
    {
      label: "Employers",
      count: employerCount,
      barColor: "bg-emerald-500",
      badgeColor: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Administrators",
      count: adminCount,
      barColor: "bg-purple-600",
      badgeColor: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-800 p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border-[28px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 size-56 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider text-sky-200">
              <ShieldCheck size={14} />
              ADMIN CONTROL CENTER
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              Platform Overview
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-blue-100/80 sm:text-base">
              Monitor user growth, moderate job listings, and manage registered
              companies across JobHub from one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/admin/users"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-blue-50"
            >
              <Users size={17} />
              Manage Users
            </Link>
            <Link
              href="/dashboard/admin/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <BriefcaseBusiness size={17} />
              Manage Jobs
            </Link>
          </div>
        </div>
      </section>

      {warning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {warning}
        </div>
      )}

      {/* KPI Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Platform Metrics
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Live snapshot of users, listings, and organizations.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={22} />
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                  />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {card.title}
                </p>
                {loading ? (
                  <div className="mt-2 h-8 w-14 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <h3 className="mt-1 text-3xl font-bold text-slate-900">
                    {card.value}
                  </h3>
                )}
                <p className="mt-2 text-xs text-slate-400">{card.subtitle}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Middle Row: User Distribution + Quick Actions */}
      <section className="grid gap-6 xl:grid-cols-3">
        {/* Role Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                User Role Distribution
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Breakdown of registered accounts across the platform.
              </p>
            </div>
            <Link
              href="/dashboard/admin/users"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all →
            </Link>
          </div>

          <div className="mt-6 space-y-5">
            {roleBreakdown.map((item) => {
              const percentage =
                totalUsers > 0
                  ? Math.round((item.count / totalUsers) * 100)
                  : 0;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-700">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.badgeColor}`}
                      >
                        {loading ? "..." : item.count}
                      </span>
                      <span className="w-10 text-right text-xs font-medium text-slate-400">
                        {loading ? "-" : `${percentage}%`}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.barColor}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Jump directly to moderation tools.
          </p>

          <div className="mt-5 space-y-3">
            <Link
              href="/dashboard/admin/jobs"
              className="flex items-center justify-between rounded-xl bg-blue-600 p-4 text-white transition hover:bg-blue-700"
            >
              <span className="flex items-center gap-3 text-sm font-semibold">
                <BriefcaseBusiness size={19} />
                Moderate Job Listings
              </span>
              <ArrowUpRight size={17} />
            </Link>

            <Link
              href="/dashboard/admin/users"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 text-slate-700 transition hover:bg-slate-50"
            >
              <span className="flex items-center gap-3 text-sm font-semibold">
                <Users size={19} className="text-blue-600" />
                Manage Users & Roles
              </span>
              <ArrowUpRight size={17} className="text-slate-400" />
            </Link>

            <Link
              href="/dashboard/admin/companies"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 text-slate-700 transition hover:bg-slate-50"
            >
              <span className="flex items-center gap-3 text-sm font-semibold">
                <Building2 size={19} className="text-purple-600" />
                Review Companies
              </span>
              <ArrowUpRight size={17} className="text-slate-400" />
            </Link>

            <Link
              href="/dashboard/admin/categories"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 text-slate-700 transition hover:bg-slate-50"
            >
              <span className="flex items-center gap-3 text-sm font-semibold">
                <Layers size={19} className="text-amber-600" />
                Manage Categories
              </span>
              <ArrowUpRight size={17} className="text-slate-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent Jobs & Recent Companies */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Recent Jobs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Latest Job Postings
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Most recent opportunities published on JobHub.
              </p>
            </div>
            <Link
              href="/dashboard/admin/jobs"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-16 rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : data.jobs.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No job listings available.
            </p>
          ) : (
            <div className="space-y-3">
              {data.jobs.slice(0, 5).map((job) => (
                <div
                  key={job._id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-blue-100 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/jobs/${job._id}`}
                      className="block truncate font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {job.title}
                    </Link>
                    <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-blue-600">
                        {job.categoryName}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} />
                        {job.location}
                      </span>
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      job.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Companies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Registered Companies
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Organizations actively hiring on the platform.
              </p>
            </div>
            <Link
              href="/dashboard/admin/companies"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-16 rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : data.companies.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No companies registered yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.companies.slice(0, 5).map((company) => (
                <div
                  key={company._id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-blue-100 hover:bg-slate-50/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                      <Building2 size={18} />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/companies/${company._id}`}
                        className="block truncate font-semibold text-slate-900 hover:text-blue-600"
                      >
                        {company.name}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {company.industry} • {company.location}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={12} />
                    Verified
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
