"use client";

import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Users,
  Search,
  Building2,
  UserRound,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/role-routes";

const CareerCTA = () => {
  const { data: session, isPending } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const role = isAuthenticated ? normalizeRole(session?.user?.role) : null;

  const jobseekerCta = !isAuthenticated
    ? { label: "Find Your Dream Job", href: "/sign-up?role=jobseeker" }
    : role === "jobseeker"
      ? { label: "Browse Open Jobs", href: "/dashboard/jobseeker/jobs" }
      : { label: "Explore Job Board", href: "/jobs" };

  const employerCta = !isAuthenticated
    ? { label: "Start Hiring Today", href: "/sign-up?role=employer" }
    : role === "employer"
      ? { label: "Post a New Job", href: "/dashboard/employer/post-job" }
      : role === "admin"
        ? { label: "Open Admin Panel", href: "/dashboard/admin" }
        : { label: "Explore Companies", href: "/companies" };

  return (
    <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Join JobHub
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Your Next Opportunity
            <span className="text-blue-600"> Starts Here</span>
          </h2>

          <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg">
            Whether you&apos;re looking for your dream job or searching for
            exceptional talent, JobHub brings the right people together.
          </p>
        </div>

        {/* CTA Cards */}
        <div className="grid gap-7 lg:grid-cols-2">
          {/* Jobseeker Card */}
          <div className="relative overflow-hidden rounded-3xl bg-blue-600 p-8 shadow-xl shadow-blue-100 sm:p-10">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />

            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white">
                <UserRound size={30} />
              </div>

              <h3 className="mt-7 text-2xl font-bold text-white sm:text-3xl">
                Looking for a Job?
              </h3>

              <p className="mt-4 max-w-md text-sm leading-7 text-blue-100 sm:text-base">
                Discover exciting career opportunities, connect with top
                companies, and find the perfect job that matches your skills and
                ambitions.
              </p>

              <div className="mt-7 space-y-3">
                {[
                  "Explore thousands of job opportunities",
                  "Save jobs and track applications",
                  "Connect with top companies",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-white">
                      ✓
                    </span>
                    <span className="text-sm font-medium text-white">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              {isPending ? (
                <div className="mt-9 h-12 w-52 animate-pulse rounded-xl bg-white/25" />
              ) : (
                <Link
                  href={jobseekerCta.href}
                  className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 transition hover:-translate-y-1 hover:bg-blue-50"
                >
                  {jobseekerCta.label}
                  <ArrowRight size={18} />
                </Link>
              )}

              <div className="absolute -bottom-5 right-0 hidden text-white/15 sm:block">
                <Search size={115} />
              </div>
            </div>
          </div>

          {/* Employer Card */}
          <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 shadow-xl shadow-gray-200 sm:p-10">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />

            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-blue-400">
                <Building2 size={30} />
              </div>

              <h3 className="mt-7 text-2xl font-bold text-white sm:text-3xl">
                Hiring New Talent?
              </h3>

              <p className="mt-4 max-w-md text-sm leading-7 text-gray-300 sm:text-base">
                Find skilled professionals, create job opportunities, and
                connect with the right candidates to build your dream team.
              </p>

              <div className="mt-7 space-y-3">
                {[
                  "Create your company profile",
                  "Post and manage job opportunities",
                  "Find and connect with talented candidates",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/20 text-blue-400">
                      ✓
                    </span>
                    <span className="text-sm font-medium text-gray-200">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              {isPending ? (
                <div className="mt-9 h-12 w-52 animate-pulse rounded-xl bg-white/15" />
              ) : (
                <Link
                  href={employerCta.href}
                  className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-blue-700"
                >
                  {employerCta.label}
                  <ArrowRight size={18} />
                </Link>
              )}

              <div className="absolute -bottom-5 right-0 hidden text-white/10 sm:block">
                <Users size={115} />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Text */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm text-gray-500">
          <BriefcaseBusiness size={18} className="text-blue-600" />
          <span>One platform. Endless opportunities. Better careers.</span>
        </div>
      </div>
    </section>
  );
};

export default CareerCTA;
