"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, BriefcaseBusiness } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import ProfileDropdown from "../profile/ProfileDropdown";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: session, isPending } = useSession();

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <BriefcaseBusiness size={22} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-gray-900">
            Job<span className="text-blue-600">Hub</span>
          </span>
        </Link>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

          {isPending ? (
            <div className="h-10 w-28 animate-pulse rounded-lg bg-gray-100" />
          ) : session?.user ? (
            <ProfileDropdown
              name={session.user.name}
              email={session.user.email}
              image={session.user.image}
              phone={session.user.phone}
              role={session.user.role}
            />
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-lg px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-blue-600"
              >
                Login
              </Link>

              <Link
                href="/sign-up"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="rounded-lg p-2 text-gray-700 transition hover:bg-gray-100"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-5 shadow-lg md:hidden">
          {isPending ? (
            <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
          ) : session?.user ? (
            <ProfileDropdown
              name={session.user.name}
              email={session.user.email}
              image={session.user.image}
              phone={session.user.phone}
              role={session.user.role}
            />
          ) : (
            <div className="flex flex-col gap-3">
              <Link
                href="/sign-in"
                onClick={closeMenu}
                className="rounded-lg border border-gray-200 px-4 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Login
              </Link>

              <Link
                href="/sign-up"
                onClick={closeMenu}
                className="rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
