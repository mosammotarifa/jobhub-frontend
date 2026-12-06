"use client";

import {
  CalendarDays,
  FileText,
  Mail,
  Phone,
  UserRound,
  X,
  ArrowUpRight,
} from "lucide-react";
import type { ApplicantProfile } from "@/lib/application.service";

interface ApplicantProfileModalProps {
  applicant: ApplicantProfile | null;
  resumeUrl?: string;
  coverLetter?: string;
  jobTitle?: string;
  appliedAt?: string;
  onClose: () => void;
}

export default function ApplicantProfileModal({
  applicant,
  resumeUrl,
  coverLetter,
  jobTitle,
  appliedAt,
  onClose,
}: ApplicantProfileModalProps) {
  if (!applicant) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="applicant-profile-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            {applicant.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={applicant.image}
                alt={applicant.name}
                className="size-16 rounded-2xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-blue-600">
                {applicant.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Candidate Profile
              </p>
              <h2
                id="applicant-profile-title"
                className="mt-1 text-xl font-bold text-slate-900"
              >
                {applicant.name}
              </h2>
              {jobTitle && (
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Applied for {jobTitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close applicant profile"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Mail size={14} className="text-blue-600" />
              Email Address
            </div>
            <p className="mt-1.5 break-all text-sm font-semibold text-slate-900">
              {applicant.email || "Not provided"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Phone size={14} className="text-blue-600" />
              Phone Number
            </div>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {applicant.phone || "Not provided"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <UserRound size={14} className="text-blue-600" />
              Member Since
            </div>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {applicant.createdAt
                ? new Date(applicant.createdAt).toLocaleDateString()
                : "JobHub Member"}
            </p>
          </div>

          {appliedAt && (
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <CalendarDays size={14} className="text-blue-600" />
                Applied Date
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {new Date(appliedAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        {coverLetter && (
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Cover Letter
            </p>
            <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
              {coverLetter}
            </p>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <FileText size={16} />
              Open Resume
              <ArrowUpRight size={15} />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
