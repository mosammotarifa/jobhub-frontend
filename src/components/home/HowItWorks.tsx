"use client";

import Link from "next/link";
import {
  UserRoundPlus,
  Search,
  Send,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath, normalizeRole } from "@/lib/role-routes";

const steps = [
  {
    number: "01",
    icon: UserRoundPlus,
    title: "Create Your Account",
    description:
      "Sign up for free and create your professional profile to showcase your skills, experience, and qualifications.",
  },
  {
    number: "02",
    icon: Search,
    title: "Find Your Dream Job",
    description:
      "Explore thousands of opportunities, discover top companies, and find jobs that match your career goals.",
  },
  {
    number: "03",
    icon: Send,
    title: "Apply & Get Hired",
    description:
      "Submit your application, track its progress, and take the next step toward your dream career.",
  },
];

const HowItWorks = () => {
  const { data: session, isPending } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const role = isAuthenticated ? normalizeRole(session?.user?.role) : null;

  const ctaConfig = !isAuthenticated
    ? { label: "Get Started Now", href: "/sign-up" }
    : role === "employer"
      ? { label: "Go to Employer Dashboard", href: "/dashboard/employer" }
      : role === "admin"
        ? { label: "Open Admin Dashboard", href: "/dashboard/admin" }
        : { label: "Browse Open Jobs", href: getDashboardPath("jobseeker") + "/jobs" };

  return (
    <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Simple Process
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            How <span className="text-blue-600">JobHub</span> Works
          </h2>

          <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg">
            Finding your dream job doesn&apos;t have to be complicated. Follow
            three simple steps and start building your future.
          </p>
        </div>

        {/* Steps */}
        <div className="relative mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative rounded-2xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
              >
                {/* Step Number */}
                <div className="flex items-center justify-between">
                  <span className="text-5xl font-extrabold text-blue-100 transition group-hover:text-blue-200">
                    {step.number}
                  </span>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={27} />
                  </div>
                </div>

                {/* Content */}
                <h3 className="mt-8 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-gray-600">
                  {step.description}
                </p>

                {/* Bottom Indicator */}
                <div className="mt-7 flex items-center gap-2 text-sm font-semibold text-blue-600">
                  <CheckCircle2 size={17} />
                  <span>Easy & Simple</span>
                </div>

                {/* Connector Arrow */}
                {index !== steps.length - 1 && (
                  <div className="absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-gray-200 bg-white p-2 text-blue-600 md:flex">
                    <ArrowRight size={18} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center">
          {isPending ? (
            <div className="mx-auto h-12 w-48 animate-pulse rounded-xl bg-blue-200/70" />
          ) : (
            <Link
              href={ctaConfig.href}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
            >
              {ctaConfig.label}
              <ArrowRight size={18} />
            </Link>
          )}

          <p className="mt-4 text-sm text-gray-500">
            Your next career opportunity is just a few steps away.
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
