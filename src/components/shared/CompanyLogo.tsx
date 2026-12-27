"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";

interface CompanyLogoProps {
  src?: string | null;
  name: string;
  sizeClass?: string;
  iconSize?: number;
  className?: string;
}

export default function CompanyLogo({
  src,
  name,
  sizeClass = "size-28 sm:size-32",
  iconSize = 44,
  className = "",
}: CompanyLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage && src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={`${name} logo`}
        onError={() => setFailedSrc(src)}
        className={`${sizeClass} rounded-2xl border-4 border-white bg-white object-cover shadow-md ring-1 ring-slate-200/80 dark:border-slate-800 dark:ring-slate-700 ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex ${sizeClass} items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-blue-50 to-sky-100 text-blue-600 shadow-md ring-1 ring-slate-200/80 dark:border-slate-800 dark:ring-slate-700 ${className}`}
    >
      <Building2 size={iconSize} />
    </div>
  );
}
