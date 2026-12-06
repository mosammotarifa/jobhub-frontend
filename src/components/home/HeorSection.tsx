"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  Building2,
  Sparkles,
  Layers,
} from "lucide-react";
import { getJobs } from "@/lib/job.service";
import { getCompanies } from "@/lib/company.service";
import { getCategories, type Category } from "@/lib/category.service";
import type { Job } from "@/types/job.types";

const FALLBACK_SEARCHES = ["Developer", "Designer", "Marketing", "Remote"];

const HeroSection = () => {
  const [featuredPreview, setFeaturedPreview] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalCompanies: 0,
    totalCategories: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadHeroData = async () => {
      try {
        const [jobsRes, companiesRes, categoriesRes] = await Promise.allSettled([
          getJobs({ sortBy: "newest", limit: 4 }),
          getCompanies(),
          getCategories(),
        ]);

        if (ignore) return;

        const jobs =
          jobsRes.status === "fulfilled" ? (jobsRes.value.jobs ?? []) : [];
        const totalJobs =
          jobsRes.status === "fulfilled"
            ? (jobsRes.value.totalJobs ?? jobs.length)
            : 0;

        const companies =
          companiesRes.status === "fulfilled"
            ? (companiesRes.value.companies ?? [])
            : [];
        const totalCompanies =
          companiesRes.status === "fulfilled"
            ? (companiesRes.value.totalCompanies ?? companies.length)
            : 0;

        const loadedCategories =
          categoriesRes.status === "fulfilled"
            ? (categoriesRes.value.categories ?? [])
            : [];

        setFeaturedPreview(jobs.slice(0, 2));
        setCategories(loadedCategories.slice(0, 4));
        setStats({
          totalJobs,
          totalCompanies,
          totalCategories: loadedCategories.length,
        });
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadHeroData();

    return () => {
      ignore = true;
    };
  }, []);

  const formatSalary = (min: number, max: number) =>
    `৳${min.toLocaleString("en-BD")} - ৳${max.toLocaleString("en-BD")}`;

  const primaryJob = featuredPreview[0];
  const secondaryJob = featuredPreview[1];

  return (
    <section className="relative overflow-hidden bg-slate-50">
      {/* Background Decorations */}
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-100/50 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-2 lg:px-8">
        {/* Left Content */}
        <div>
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
            <Sparkles size={16} />
            Find opportunities that matter
          </div>

          {/* Heading */}
          <h1 className="max-w-2xl text-4xl leading-tight font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Find Your
            <span className="text-blue-600"> Dream Job</span>
            <br />
            Build Your Future.
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-xl text-base leading-7 text-gray-600 sm:text-lg">
            Discover live job opportunities from verified companies. Find the
            right position, showcase your skills, and take the next step in your
            career.
          </p>

          {/* Search Form */}
          <form
            action="/jobs"
            method="GET"
            className="mt-9 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg shadow-gray-200/60 sm:flex-row sm:items-center"
          >
            {/* Job Search */}
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search className="shrink-0 text-blue-600" size={21} />

              <input
                type="text"
                name="search"
                placeholder="Job title or keyword"
                className="w-full bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>

            <div className="hidden h-10 w-px bg-gray-200 sm:block" />

            {/* Location Search */}
            <div className="flex flex-1 items-center gap-3 px-3">
              <MapPin className="shrink-0 text-blue-600" size={21} />

              <input
                type="text"
                name="location"
                placeholder="City or location"
                className="w-full bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Search size={18} />
              Search Jobs
            </button>
          </form>

          {/* Popular Categories / Searches */}
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-gray-700">Popular:</span>

            {loading ? (
              [1, 2, 3, 4].map((item) => (
                <span
                  key={item}
                  className="h-8 w-20 animate-pulse rounded-full bg-slate-200/80"
                />
              ))
            ) : categories.length > 0 ? (
              categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/jobs?categoryId=${encodeURIComponent(cat._id)}`}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-gray-600 transition hover:border-blue-300 hover:text-blue-600"
                >
                  {cat.name}
                </Link>
              ))
            ) : (
              FALLBACK_SEARCHES.map((item) => (
                <Link
                  key={item}
                  href={`/jobs?search=${encodeURIComponent(item)}`}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-gray-600 transition hover:border-blue-300 hover:text-blue-600"
                >
                  {item}
                </Link>
              ))
            )}
          </div>

          {/* Live Statistics */}
          <div className="mt-12 flex flex-wrap gap-8 border-t border-gray-200 pt-8">
            <div>
              <div className="flex items-center gap-2">
                <BriefcaseBusiness size={19} className="text-blue-600" />
                {loading ? (
                  <span className="h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <span className="text-2xl font-bold text-gray-900">
                    {stats.totalJobs.toLocaleString("en-BD")}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-gray-500">Live Job Openings</p>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <Building2 size={19} className="text-blue-600" />
                {loading ? (
                  <span className="h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <span className="text-2xl font-bold text-gray-900">
                    {stats.totalCompanies.toLocaleString("en-BD")}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-gray-500">Hiring Companies</p>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <Layers size={19} className="text-blue-600" />
                {loading ? (
                  <span className="h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <span className="text-2xl font-bold text-gray-900">
                    {stats.totalCategories.toLocaleString("en-BD")}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-gray-500">Job Categories</p>
            </div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="relative mx-auto hidden w-full max-w-lg lg:block">
          {/* Main Card */}
          <div className="relative rounded-3xl border border-gray-100 bg-white p-8 shadow-2xl shadow-blue-100/70">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Live opportunities
                </p>
                <h3 className="mt-1 text-2xl font-bold text-gray-900">
                  Find the perfect match
                </h3>
              </div>

              <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
                <BriefcaseBusiness size={28} />
              </div>
            </div>

            {loading ? (
              <div className="mt-8 space-y-4 animate-pulse">
                <div className="rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-4">
                    <div className="size-12 rounded-xl bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-5 w-3/4 rounded bg-slate-200" />
                      <div className="h-3.5 w-1/2 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="mt-5 flex gap-2">
                    <div className="h-6 w-20 rounded-full bg-blue-50" />
                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                  </div>
                  <div className="mt-5 h-5 w-1/2 rounded bg-slate-200" />
                </div>

                <div className="rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-4">
                    <div className="size-12 rounded-xl bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-5 w-2/3 rounded bg-slate-200" />
                      <div className="h-3.5 w-1/3 rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              </div>
            ) : primaryJob ? (
              <>
                {/* Live Job Card 1 */}
                <Link
                  href={`/jobs/${primaryJob._id}`}
                  className="mt-8 block rounded-2xl border border-gray-100 p-5 transition hover:border-blue-200 hover:bg-slate-50/60"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-lg font-extrabold text-blue-600">
                      {primaryJob.title.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate font-bold text-gray-900">
                        {primaryJob.title}
                      </h4>
                      <p className="mt-1 truncate text-sm text-gray-500">
                        {primaryJob.location}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                      {primaryJob.jobType.replace("-", " ")}
                    </span>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                      {primaryJob.categoryName}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-sm font-semibold text-gray-900">
                      {formatSalary(
                        primaryJob.salary.min,
                        primaryJob.salary.max,
                      )}
                    </span>
                    <span className="text-sm font-medium text-blue-600">
                      View Job →
                    </span>
                  </div>
                </Link>

                {/* Live Job Card 2 */}
                {secondaryJob && (
                  <Link
                    href={`/jobs/${secondaryJob._id}`}
                    className="mt-4 block rounded-2xl border border-gray-100 p-5 transition hover:border-blue-200 hover:bg-slate-50/60"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-lg font-extrabold text-purple-600">
                        {secondaryJob.title.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <h4 className="truncate font-bold text-gray-900">
                          {secondaryJob.title}
                        </h4>
                        <p className="mt-1 truncate text-sm text-gray-500">
                          {secondaryJob.categoryName}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs capitalize text-gray-500">
                        {secondaryJob.jobType.replace("-", " ")} ·{" "}
                        {secondaryJob.location}
                      </span>
                      <ArrowRight size={18} className="text-blue-600" />
                    </div>
                  </Link>
                )}
              </>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-gray-200 p-8 text-center">
                <BriefcaseBusiness
                  size={30}
                  className="mx-auto text-slate-400"
                />
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  No open roles posted yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Browse jobs or post an opening from your employer workspace.
                </p>
                <Link
                  href="/jobs"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Explore Jobs <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>

          {/* Floating Card */}
          <div className="absolute -right-8 -top-8 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Building2 size={22} />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">
                  {loading ? "..." : `${stats.totalCompanies} Companies`}
                </p>
                <p className="text-xs text-gray-500">
                  Verified employers hiring
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Floating Card */}
          <div className="absolute -bottom-7 -left-8 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Sparkles size={22} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {loading ? "..." : `${stats.totalJobs} Active Roles`}
                </p>
                <p className="text-xs text-gray-500">
                  Updated in real time
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
