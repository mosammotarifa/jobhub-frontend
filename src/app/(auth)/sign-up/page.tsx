"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
  clearPendingSocialAuth,
  setPendingSocialAuth,
  showToast,
} from "@/lib/toast";
import {
  getDashboardPath,
  getSafeCallbackUrl,
  isCallbackAllowedForRole,
  normalizeRole,
} from "@/lib/role-routes";
import { AuthPageSkeleton } from "@/components/skeletons/PageSkeletons";
import {
  signUpSchema,
  type SignUpValues,
} from "@/lib/validations/auth.validation";

function SignUpFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const requestedRole =
    searchParams.get("role") === "employer" ? "employer" : "jobseeker";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      image: "",
      role: requestedRole,
      password: "",
      confirmPassword: "",
    },
  });
  // Email and password registration
  const onSubmit = async (values: SignUpValues) => {
    setLoading(true);
    setServerError("");

    try {
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        image: values.image || undefined,
        role: values.role,
      });

      if (error) {
        setServerError(error.message || "Unable to create your account.");
        return;
      }

      const { data: session } = await authClient.getSession();

      if (!session?.user) {
        setServerError("Unable to retrieve your session.");
        return;
      }

      const role = normalizeRole(session.user.role);
      const targetPath =
        safeCallbackUrl && isCallbackAllowedForRole(safeCallbackUrl, role)
          ? safeCallbackUrl
          : getDashboardPath(role);

      const userName = session.user.name?.trim();
      showToast(
        userName
          ? `Successfully signed up! Welcome, ${userName}!`
          : "Successfully signed up! Welcome to JobHub!",
        "success",
      );

      router.replace(targetPath);
      router.refresh();
    } catch {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Google and GitHub registration
  const handleSocialSignUp = async (provider: "google" | "github") => {
    setLoading(true);
    setServerError("");
    setPendingSocialAuth("sign-up");

    try {
      const res = await authClient.signIn.social({
        provider,
        callbackURL: safeCallbackUrl ?? "/",
      });

      if (res?.error) {
        clearPendingSocialAuth();
        setServerError(
          res.error.message ||
            `Unable to sign up with ${provider}. Please try again.`,
        );
        setLoading(false);
      }
    } catch {
      clearPendingSocialAuth();
      setServerError(`Unable to sign up with ${provider}. Please try again.`);
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 sm:px-6 lg:py-16">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 size-96 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 size-96 rounded-full bg-indigo-100/60 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/60 lg:max-w-6xl lg:grid-cols-5">
        {/* Left Side */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 p-8 text-white sm:p-10 lg:col-span-2 lg:flex lg:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border-[40px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full border-[40px] border-white/5" />

          <div className="relative">
            <Link href="/" className="text-3xl font-extrabold tracking-tight">
              Job<span className="text-blue-300">Hub</span>
            </Link>

            <div className="mt-16">
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-blue-100">
                Your Career Starts Here
              </span>

              <h1 className="mt-8 text-4xl font-bold leading-tight sm:text-5xl">
                Find the job.
                <br />
                Build your
                <br />
                <span className="text-blue-300">future.</span>
              </h1>

              <p className="mt-6 max-w-sm leading-7 text-blue-100/80">
                Join JobHub and connect with opportunities, talented people, and
                companies that help you grow.
              </p>
            </div>

            <div className="mt-12 space-y-5">
              {[
                "Discover opportunities that match your skills",
                "Connect with trusted companies",
                "Take the next step in your career",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-400/20 text-blue-200">
                    ✓
                  </span>
                  <span className="text-sm text-blue-100">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative mt-16 text-xs text-blue-200/60">
            © {new Date().getFullYear()} JobHub. All rights reserved.
          </p>
        </div>

        {/* Right Side - Form */}
        <div className="p-6 sm:p-10 lg:col-span-3 lg:p-12">
          <div className="mx-auto max-w-lg">
            {/* Mobile Brand Header */}
            <div className="mb-6 flex items-center justify-between lg:hidden">
              <Link
                href="/"
                className="text-2xl font-extrabold tracking-tight text-slate-900"
              >
                Job<span className="text-blue-600">Hub</span>
              </Link>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                Sign Up
              </span>
            </div>

            {/* Header */}
            <div className="mb-8">
              <p className="text-sm font-semibold text-blue-600">
                GET STARTED FOR FREE
              </p>

              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Create your account
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  href={
                    safeCallbackUrl
                      ? `/sign-in?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
                      : "/sign-in"
                  }
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  Sign in
                </Link>
              </p>
            </div>

            {/* Server Error */}
            {serverError && (
              <p className="mb-5 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {serverError}
              </p>
            )}

            {/* Social Sign Up */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSocialSignUp("google")}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
              >
                Google
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleSocialSignUp("github")}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
              >
                GitHub
              </button>
            </div>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">
                OR CONTINUE WITH EMAIL
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full name
                </label>
                <input
                  {...register("name")}
                  placeholder="Enter your full name"
                  className={`${inputClass} rounded-xl border-slate-200 py-3 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email and Phone */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Email address
                  </label>
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="you@example.com"
                    className={`${inputClass} rounded-xl border-slate-200 py-3 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Phone number
                  </label>
                  <input
                    {...register("phone")}
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    className={`${inputClass} rounded-xl border-slate-200 py-3 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Profile Image */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Profile image URL
                  <span className="ml-1 font-normal text-slate-400">
                    (Optional)
                  </span>
                </label>
                <input
                  {...register("image")}
                  type="url"
                  placeholder="https://example.com/profile.jpg"
                  className={`${inputClass} rounded-xl border-slate-200 py-3 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                />
                {errors.image && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.image.message}
                  </p>
                )}
              </div>

              {/* Role */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  I want to join as
                </label>
                <select
                  {...register("role")}
                  className={`${inputClass} rounded-xl border-slate-200 py-3 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                >
                  <option value="jobseeker">Job Seeker</option>
                  <option value="employer">Employer</option>
                </select>
                {errors.role && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.role.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    className={`${inputClass} rounded-xl border-slate-200 py-3 pr-12 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    {...register("confirmPassword")}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    className={`${inputClass} rounded-xl border-slate-200 py-3 pr-12 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 hover:shadow-blue-600/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs leading-5 text-slate-400">
              By creating an account, you agree to JobHub&apos;s Terms of Service and
              Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function SignUpForm() {
  return (
    <Suspense fallback={<AuthPageSkeleton />}>
      <SignUpFormContent />
    </Suspense>
  );
}
