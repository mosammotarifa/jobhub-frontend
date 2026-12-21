export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Terms & Conditions
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          Guidelines for using the JobHub platform as a job seeker or employer.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-slate-600">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Account Responsibilities
            </h2>
            <p className="mt-2">
              Users are responsible for keeping their login credentials secure
              and providing accurate profile, company, and application details.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Job Listings & Applications
            </h2>
            <p className="mt-2">
              Employers must publish genuine job opportunities with accurate
              compensation, requirements, and deadlines. Job seekers may apply
              with truthful resumes and cover letters.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Platform Moderation
            </h2>
            <p className="mt-2">
              JobHub administrators reserve the right to deactivate or remove
              misleading listings, profiles, or accounts that violate platform
              standards.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
