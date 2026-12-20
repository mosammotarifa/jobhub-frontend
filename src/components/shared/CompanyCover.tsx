"use client";

import { useState, type ReactNode } from "react";

interface CompanyCoverProps {
  src?: string | null;
  name: string;
  heightClass?: string;
  className?: string;
  children?: ReactNode;
}

export default function CompanyCover({
  src,
  name,
  heightClass = "h-44 sm:h-56",
  className = "",
  children,
}: CompanyCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = src?.trim() || "";
  const showImage = Boolean(trimmedSrc) && failedSrc !== trimmedSrc;

  return (
    <div
      className={`relative ${heightClass} overflow-hidden bg-gradient-to-r from-slate-900 via-blue-900 to-sky-600 ${className}`}
    >
      {showImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={trimmedSrc}
            alt={`${name} cover`}
            onError={() => setFailedSrc(trimmedSrc)}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-slate-950/15 to-slate-950/25" />
        </>
      ) : (
        <>
          <div className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full border-[32px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-sky-300/15 blur-3xl" />
        </>
      )}

      {children}
    </div>
  );
}
