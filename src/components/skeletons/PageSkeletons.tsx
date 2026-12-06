import React from "react";

export function StatCardSkeletonGrid({
  count = 4,
  columns = "4",
}: {
  count?: number;
  columns?: "2" | "4" | "5";
}) {
  const gridClass =
    columns === "5"
      ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      : columns === "2"
        ? "grid gap-5 sm:grid-cols-2"
        : "grid gap-5 sm:grid-cols-2 xl:grid-cols-4";

  return (
    <div className={gridClass}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="size-11 rounded-xl bg-slate-200" />
            <div className="size-5 rounded bg-slate-100" />
          </div>
          <div className="mt-5 h-4 w-28 rounded bg-slate-200" />
          <div className="mt-2 h-8 w-16 rounded bg-slate-200" />
          <div className="mt-2 h-3 w-24 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function JobCardSkeletonGrid({
  count = 6,
  columns = "3",
}: {
  count?: number;
  columns?: "2" | "3";
}) {
  const gridClass =
    columns === "2"
      ? "grid gap-5 md:grid-cols-2"
      : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={gridClass}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-6 w-24 rounded-md bg-blue-50" />
            <div className="h-6 w-20 rounded-md bg-slate-100" />
          </div>

          <div className="mt-6 flex items-start gap-3">
            <div className="size-12 shrink-0 rounded-xl bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-3/4 rounded bg-slate-200" />
              <div className="h-3.5 w-1/2 rounded bg-slate-100" />
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-5/6 rounded bg-slate-100" />
            <div className="h-3.5 w-2/3 rounded bg-slate-100" />
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
            <div className="h-4 w-36 rounded bg-slate-100" />
            <div className="h-4 w-44 rounded bg-slate-100" />
          </div>

          <div className="mt-6">
            <div className="h-3 w-24 rounded bg-slate-100" />
            <div className="mt-2 h-6 w-40 rounded bg-slate-200" />
          </div>

          <div className="mt-6 h-11 w-full rounded-xl bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export function CompanyCardSkeletonGrid({
  count = 4,
  columns = "4",
}: {
  count?: number;
  columns?: "2" | "3" | "4";
}) {
  const gridClass =
    columns === "2"
      ? "grid gap-5 md:grid-cols-2"
      : columns === "3"
        ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        : "grid gap-6 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className={gridClass}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="size-16 rounded-2xl bg-slate-200" />
          <div className="mt-6 h-5 w-2/3 rounded bg-slate-200" />
          <div className="mt-2.5 h-4 w-1/2 rounded bg-slate-100" />
          <div className="mt-5 h-4 w-3/4 rounded bg-slate-100" />
          <div className="mt-3 h-4 w-1/2 rounded bg-blue-50" />
          <div className="mt-6 h-11 w-full rounded-xl bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export function ApplicationCardSkeletonList({
  count = 3,
}: {
  count?: number;
}) {
  return (
    <div className="space-y-5">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="size-12 rounded-xl bg-slate-200" />
              <div className="space-y-2">
                <div className="h-5 w-44 rounded bg-slate-200" />
                <div className="h-3.5 w-32 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-7 w-24 rounded-full bg-slate-200" />
          </div>

          <div className="my-5 border-t border-slate-100" />
          <div className="h-16 rounded-xl bg-slate-100" />
          <div className="mt-5 h-24 rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-4">
        <div className="grid grid-cols-5 gap-4">
          <div className="h-3.5 w-20 rounded bg-slate-200" />
          <div className="h-3.5 w-16 rounded bg-slate-200" />
          <div className="h-3.5 w-24 rounded bg-slate-200" />
          <div className="h-3.5 w-16 rounded bg-slate-200" />
          <div className="ml-auto h-3.5 w-20 rounded bg-slate-200" />
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-5 items-center gap-4 px-6 py-4"
          >
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-slate-200" />
              <div className="space-y-2">
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="h-3 w-36 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-6 w-20 rounded-full bg-slate-100" />
            <div className="h-4 w-16 rounded bg-slate-100" />
            <div className="h-4 w-20 rounded bg-slate-100" />
            <div className="ml-auto flex gap-2">
              <div className="h-8 w-24 rounded-lg bg-slate-200" />
              <div className="h-8 w-16 rounded-lg bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormPageSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="h-4 w-36 rounded bg-slate-200" />
        <div className="mt-5 size-14 rounded-2xl bg-slate-200" />
        <div className="mt-5 h-7 w-64 rounded bg-slate-200" />
        <div className="mt-2 h-4 w-96 max-w-full rounded bg-slate-100" />
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-12 w-full rounded-xl bg-slate-100" />
          </div>
        ))}
        <div className="h-12 w-full rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="mt-6 h-6 w-28 rounded-full bg-slate-100" />
        <div className="mt-3 h-8 w-80 max-w-full rounded bg-slate-200" />
        <div className="mt-4 flex gap-4">
          <div className="h-4 w-28 rounded bg-slate-100" />
          <div className="h-4 w-28 rounded bg-slate-100" />
          <div className="h-4 w-32 rounded bg-slate-100" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
            <div className="h-16 rounded-xl bg-slate-100" />
            <div className="h-16 rounded-xl bg-slate-100" />
          </div>
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="h-6 w-44 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-11/12 rounded bg-slate-100" />
            <div className="h-4 w-4/5 rounded bg-slate-100" />
          </div>
        </div>
        <div className="h-52 rounded-2xl border border-slate-200 bg-white p-6" />
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Hero Skeleton */}
      <section className="bg-slate-50 px-4 py-20 sm:px-6 md:py-28 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="h-9 w-56 rounded-full bg-blue-100/70" />
            <div className="mt-6 h-14 w-4/5 rounded-2xl bg-slate-200" />
            <div className="mt-3 h-14 w-3/5 rounded-2xl bg-slate-200" />
            <div className="mt-6 h-5 w-full max-w-lg rounded bg-slate-200/80" />
            <div className="mt-2 h-5 w-2/3 max-w-lg rounded bg-slate-200/80" />
            <div className="mt-9 h-20 w-full rounded-2xl border border-slate-200 bg-white" />
            <div className="mt-6 flex gap-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-8 w-20 rounded-full bg-slate-200/80"
                />
              ))}
            </div>
            <div className="mt-12 flex gap-8 border-t border-slate-200 pt-8">
              {[1, 2, 3].map((item) => (
                <div key={item} className="space-y-2">
                  <div className="h-7 w-20 rounded bg-slate-200" />
                  <div className="h-4 w-24 rounded bg-slate-200/70" />
                </div>
              ))}
            </div>
          </div>

          <div className="hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:block">
            <div className="h-6 w-44 rounded bg-slate-200" />
            <div className="mt-3 h-7 w-60 rounded bg-slate-200" />
            <div className="mt-8 h-44 rounded-2xl border border-slate-100 bg-slate-50" />
            <div className="mt-4 h-28 rounded-2xl border border-slate-100 bg-slate-50" />
          </div>
        </div>
      </section>

      {/* Top Companies Skeleton */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="space-y-3">
            <div className="h-7 w-36 rounded-full bg-blue-50" />
            <div className="h-10 w-72 rounded-xl bg-slate-200" />
          </div>
          <CompanyCardSkeletonGrid count={4} columns="4" />
        </div>
      </section>

      {/* Latest Jobs Skeleton */}
      <section className="bg-white px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="space-y-3">
            <div className="h-5 w-36 rounded bg-blue-50" />
            <div className="h-10 w-56 rounded-xl bg-slate-200" />
          </div>
          <JobCardSkeletonGrid count={6} columns="3" />
        </div>
      </section>
    </div>
  );
}

export function DashboardOverviewSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="h-6 w-40 rounded-full bg-slate-200" />
        <div className="mt-4 h-9 w-64 rounded-xl bg-slate-200" />
        <div className="mt-2 h-4 w-96 max-w-full rounded bg-slate-100" />
      </div>

      <StatCardSkeletonGrid count={4} columns="4" />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-44 rounded bg-slate-200" />
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-20 rounded-xl bg-slate-100" />
          ))}
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-44 rounded bg-slate-200" />
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-20 rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AuthPageSkeleton() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 sm:px-6 lg:py-16">
      <div className="relative mx-auto grid w-full max-w-lg animate-pulse overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/60 lg:max-w-6xl lg:grid-cols-5">
        {/* Left Branding Panel Skeleton */}
        <div className="hidden flex-col justify-between bg-slate-900 p-12 lg:col-span-2 lg:flex">
          <div>
            <div className="h-8 w-32 rounded-lg bg-white/20" />
            <div className="mt-16 h-7 w-36 rounded-full bg-white/15" />
            <div className="mt-8 space-y-3">
              <div className="h-10 w-3/4 rounded-xl bg-white/20" />
              <div className="h-10 w-2/3 rounded-xl bg-white/20" />
              <div className="h-10 w-1/2 rounded-xl bg-blue-400/30" />
            </div>
            <div className="mt-10 space-y-3">
              <div className="h-4 w-5/6 rounded bg-white/15" />
              <div className="h-4 w-2/3 rounded bg-white/15" />
            </div>
            <div className="mt-12 space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="size-6 rounded-full bg-white/15" />
                  <div className="h-4 w-52 rounded bg-white/15" />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-16 h-3 w-40 rounded bg-white/15" />
        </div>

        {/* Right Form Skeleton */}
        <div className="p-6 sm:p-10 lg:col-span-3 lg:p-12">
          <div className="mx-auto max-w-lg space-y-6">
            <div>
              <div className="h-4 w-28 rounded bg-blue-100" />
              <div className="mt-3 h-8 w-64 rounded-lg bg-slate-200" />
              <div className="mt-2 h-4 w-48 rounded bg-slate-100" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
            </div>

            <div className="h-px w-full bg-slate-200" />

            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="space-y-2">
                  <div className="h-4 w-28 rounded bg-slate-200" />
                  <div className="h-12 w-full rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>

            <div className="h-12 w-full rounded-xl bg-blue-100" />
          </div>
        </div>
      </div>
    </main>
  );
}

export function ProfileSkeleton() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl animate-pulse space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="h-4 w-36 rounded bg-blue-100" />
            <div className="h-8 w-48 rounded bg-slate-200" />
            <div className="h-4 w-64 rounded bg-slate-100" />
          </div>
          <div className="h-11 w-36 rounded-xl bg-slate-200" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-36 bg-slate-200 sm:h-48" />
          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-14 flex flex-col items-center gap-5 sm:-mt-16 sm:flex-row sm:items-end">
              <div className="size-28 rounded-2xl border-4 border-white bg-slate-300 sm:size-32" />
              <div className="flex-1 space-y-2 pb-1">
                <div className="h-7 w-48 rounded bg-slate-200" />
                <div className="h-4 w-56 rounded bg-slate-100" />
              </div>
              <div className="h-9 w-40 rounded-full bg-blue-50" />
            </div>

            <div className="mt-10 grid gap-5 border-t border-slate-100 pt-8 sm:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="h-24 rounded-xl bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
