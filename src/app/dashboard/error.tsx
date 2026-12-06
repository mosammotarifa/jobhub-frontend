"use client";

import ErrorFallback from "@/components/shared/ErrorFallback";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorFallback
      error={error}
      retry={retry}
      compact
      title="Unable to load workspace"
      description="Something went wrong while loading this dashboard view. Try refreshing this section or return to the homepage."
      backHref="/"
      backLabel="Back to Home"
    />
  );
}
