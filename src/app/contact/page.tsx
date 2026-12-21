import Link from "next/link";
import { Clock, HelpCircle, Mail, MapPin } from "lucide-react";

const supportTopics = [
  {
    icon: Mail,
    title: "General & Account Support",
    detail: "support@jobhub.app",
    description:
      "Reach out for help with sign-in issues, profile updates, or account verification.",
  },
  {
    icon: HelpCircle,
    title: "Employer & Listing Inquiries",
    detail: "employers@jobhub.app",
    description:
      "Questions about company profiles, job postings, or reviewing candidate applications.",
  },
  {
    icon: Clock,
    title: "Support Hours",
    detail: "Sunday – Thursday, 9:00 AM – 6:00 PM",
    description:
      "Our support team reviews and responds to inquiries within one business day.",
  },
  {
    icon: MapPin,
    title: "Location",
    detail: "Dhaka, Bangladesh",
    description:
      "Serving job seekers and hiring teams across local and remote opportunities.",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-blue-950 to-blue-700 px-4 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl">
          <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-100">
            Help & Support
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Contact JobHub
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Need help with your account, job applications, or employer
            workspace? Here is how to reach us.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2">
          {supportTopics.map((topic) => {
            const Icon = topic.icon;
            return (
              <div
                key={topic.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={22} />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  {topic.title}
                </h2>
                <p className="mt-1 text-sm font-semibold text-blue-600">
                  {topic.detail}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {topic.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-600">
            Looking for available positions? Explore open listings directly.
          </p>
          <Link
            href="/jobs"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Browse Jobs
          </Link>
        </div>
      </section>
    </main>
  );
}
