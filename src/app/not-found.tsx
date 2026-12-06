import Link from "next/link";
import { BriefcaseBusiness, Building2, Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-slate-50 px-4 py-16 sm:px-6">
      <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-indigo-100/50 blur-3xl" />

      <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/60 sm:p-12">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <SearchX size={32} />
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-widest text-blue-600">
          404 • Page Not Found
        </p>

        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          We couldn&apos;t find that page
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
          The page you are looking for may have been moved, deleted, or the URL
          might be incorrect.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Home size={17} />
            Go Home
          </Link>

          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <BriefcaseBusiness size={17} />
            Browse Jobs
          </Link>

          <Link
            href="/companies"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Building2 size={17} />
            Companies
          </Link>
        </div>
      </div>
    </main>
  );
}
