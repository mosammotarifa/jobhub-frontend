import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

function redirectToSignIn(request: NextRequest) {
  const signInUrl = new URL("/sign-in", request.url);
  const callbackPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  if (callbackPath && callbackPath !== "/") {
    signInUrl.searchParams.set("callbackUrl", callbackPath);
  }
  return NextResponse.redirect(signInUrl);
}

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    return redirectToSignIn(request);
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
