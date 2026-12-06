"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Home, RotateCcw } from "lucide-react";

interface ErrorFallbackProps {
  error: unknown;
  retry: () => void;
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  compact?: boolean;
}

export default function ErrorFallback({
  error,
  retry,
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this page. You can retry the request or return to a safe page.",
  backHref = "/",
  backLabel = "Go Home",
  compact = false,
}: ErrorFallbackProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const errorMessage =
    error instanceof Error && error.message ? error.message : null;
  const errorDigest =
    error &&
    typeof error === "object" &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <div
      className={
        compact
          ? "flex min-h-[60vh] items-center justify-center px-4 py-12"
          : "relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-slate-50 px-4 py-16 sm:px-6"
      }
    >
      {!compact && (
        <>
          <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-red-100/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-blue-100/50 blur-3xl" />
        </>
      )}

      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/50 sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle size={32} />
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-widest text-red-600">
          Unexpected Error
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>

        {(errorMessage || errorDigest) && (
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs text-slate-600">
            {errorMessage && (
              <p className="break-words font-medium text-slate-700">
                {errorMessage}
              </p>
            )}
            {errorDigest && (
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                Reference ID: {errorDigest}
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <RotateCcw size={17} />
            Try Again
          </button>

          <Link
            href={backHref}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {backHref === "/" ? <Home size={17} /> : <ArrowLeft size={17} />}
            {backLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
