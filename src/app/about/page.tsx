import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Building2, ShieldCheck, Users } from "lucide-react";

const highlights = [
  {
    icon: BriefcaseBusiness,
    title: "Curated Job Discovery",
    description:
      "Browse opportunities by category, location, salary range, and job type with clear requirements and deadlines.",
  },
  {
    icon: Building2,
    title: "Verified Employer Profiles",
    description:
      "Explore company profiles, industries, and open positions before submitting your application.",
  },
  {
    icon: Users,
    title: "Streamlined Hiring Workflow",
    description:
      "Employers can publish roles, review resumes and cover letters, and update candidate application statuses in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Workspaces",
    description:
      "Dedicated dashboards for job seekers, employers, and platform administrators keep every workflow organized.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-blue-950 to-blue-700 px-4 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl">
          <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-100">
            About JobHub
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Connecting Talent With Opportunity
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            JobHub is a modern recruitment platform built to help job seekers
            find meaningful work and help employers hire faster.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={24} />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Ready to get started?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore active openings or create your JobHub account today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Browse Jobs
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
