import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { auth } from "@/lib/auth";
import { getDashboardPath, normalizeRole } from "@/lib/role-routes";

function redirectToSignIn(request: NextRequest) {
  const signInUrl = new URL("/sign-in", request.url);
  const callbackPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  if (callbackPath && callbackPath !== "/") {
    signInUrl.searchParams.set("callbackUrl", callbackPath);
  }
  return NextResponse.redirect(signInUrl);
}

export async function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    return redirectToSignIn(request);
  }

  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
  try {
    session = await auth.api.getSession({
      headers: request.headers,
    });
  } catch {
    return redirectToSignIn(request);
  }

  if (!session?.user) {
    return redirectToSignIn(request);
  }

  const { pathname } = request.nextUrl;
  const role = normalizeRole(session.user.role);

  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(getDashboardPath(role), request.url));
  }

  if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
    return NextResponse.redirect(new URL(getDashboardPath(role), request.url));
  }

  if (pathname.startsWith("/dashboard/employer") && role !== "employer") {
    return NextResponse.redirect(new URL(getDashboardPath(role), request.url));
  }

  if (pathname.startsWith("/dashboard/jobseeker") && role !== "jobseeker") {
    return NextResponse.redirect(new URL(getDashboardPath(role), request.url));
  }

  if (
    pathname.startsWith("/jobs/") &&
    pathname.endsWith("/apply") &&
    role !== "jobseeker"
  ) {
    return NextResponse.redirect(new URL(getDashboardPath(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/companies",
    "/companies/:path*",
    "/dashboard",
    "/dashboard/:path*",
    "/profile",
    "/jobs/:id/apply",
  ],
};
