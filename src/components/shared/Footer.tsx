"use client";

import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/role-routes";

const Footer = () => {
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const role = isAuthenticated ? normalizeRole(session?.user?.role) : null;

  const jobseekerLinks = [
    { label: "Find Jobs", href: "/jobs" },
    { label: "Saved Jobs", href: "/dashboard/jobseeker/saved-jobs" },
    { label: "My Applications", href: "/dashboard/jobseeker/applications" },
    { label: "Dashboard", href: "/dashboard/jobseeker" },
  ];

  const employerLinks = [
    { label: "My Company", href: "/dashboard/employer/company" },
    { label: "Post a Job", href: "/dashboard/employer/post-job" },
    { label: "My Jobs", href: "/dashboard/employer/jobs" },
    { label: "Dashboard", href: "/dashboard/employer" },
  ];

  const adminLinks = [
    { label: "Admin Dashboard", href: "/dashboard/admin" },
    { label: "Companies", href: "/dashboard/admin/companies" },
    { label: "Manage Jobs", href: "/dashboard/admin/jobs" },
    { label: "Manage Users", href: "/dashboard/admin/users" },
  ];

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="mb-5 flex items-center gap-2 text-2xl font-bold text-white"
            >
              <BriefcaseBusiness className="h-7 w-7 text-blue-500" />
              JobHub
            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-400">
              Connecting talented people with great opportunities.
              Find your dream job and build your future with JobHub.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 font-semibold text-white">Explore</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="hover:text-blue-400">Home</Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-blue-400">Browse Jobs</Link>
              </li>
              <li>
                <Link href="/companies" className="hover:text-blue-400">Companies</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-blue-400">About Us</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-400">Contact</Link>
              </li>
            </ul>
          </div>

          {/* Role-Aware Workspace Column 1 */}
          <div>
            <h3 className="mb-5 font-semibold text-white">
              {role === "employer"
                ? "For Employers"
                : role === "admin"
                  ? "Administration"
                  : "For Job Seekers"}
            </h3>
            <ul className="space-y-3 text-sm">
              {(role === "employer"
                ? employerLinks
                : role === "admin"
                  ? adminLinks
                  : isAuthenticated
                    ? jobseekerLinks
                    : [
                        { label: "Browse Jobs", href: "/jobs" },
                        { label: "Sign In", href: "/sign-in" },
                        { label: "Create Account", href: "/sign-up?role=jobseeker" },
                      ]
              ).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-blue-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account & Support Column */}
          <div>
            <h3 className="mb-5 font-semibold text-white">
              {isAuthenticated ? "Account & Support" : "For Employers"}
            </h3>

            <ul className="space-y-3 text-sm">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link href="/profile" className="hover:text-blue-400">
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link href="/companies" className="hover:text-blue-400">
                      Explore Companies
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      href="/sign-up?role=employer"
                      className="hover:text-blue-400"
                    >
                      Register as Employer
                    </Link>
                  </li>
                  <li>
                    <Link href="/sign-in" className="hover:text-blue-400">
                      Employer Login
                    </Link>
                  </li>
                </>
              )}

              <li>
                <Link href="/contact" className="hover:text-blue-400">
                  Help & Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 border-t border-slate-800 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 text-sm sm:flex-row">
            <p className="text-slate-400">
              © {new Date().getFullYear()} JobHub. All rights reserved.
            </p>

            <div className="flex gap-6">
              <Link href="/privacy-policy" className="hover:text-blue-400">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-blue-400">
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
