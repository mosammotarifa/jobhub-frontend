export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          How JobHub collects, uses, and protects your account and application
          information.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-slate-600">
          <section>
            <h2 className="text-base font-bold text-slate-900">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              We collect the account details you provide during registration
              (such as your name, email address, phone number, role, and profile
              image), as well as company profiles, job listings, and application
              submissions (resume links and cover letters).
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. How We Use Information
            </h2>
            <p className="mt-2">
              Your information is used solely to operate JobHub—authenticating
              your session, displaying company and job listings, delivering job
              applications to employers, and enabling platform moderation.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              3. Sessions & Security
            </h2>
            <p className="mt-2">
              Authentication sessions are managed using secure HTTP cookies. You
              can update your profile information or sign out at any time from
              your account menu.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
