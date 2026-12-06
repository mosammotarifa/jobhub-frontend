import { CompanyCardSkeletonGrid } from "@/components/skeletons/PageSkeletons";

export default function CompaniesLoading() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="h-64 animate-pulse bg-slate-900" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="-mt-20 mb-12 h-36 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-xl" />
        <CompanyCardSkeletonGrid count={6} columns="3" />
      </div>
    </main>
  );
}
