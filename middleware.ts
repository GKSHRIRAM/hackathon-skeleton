import { auth } from "./lib/auth"; // relative import — Turbopack edge runtime doesn't resolve @/ aliases in middleware
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth?.user?.id; // FIX: check .id not just .user

  // ── Protected frontend routes ────────────────────────────────────────────
  const protectedRoutes = ["/dashboard"];
  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r));

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname); // remember where they were going
    return NextResponse.redirect(loginUrl);
  }

  // ── Redirect logged-in users away from auth pages ────────────────────────
  const authRoutes = ["/login", "/register"];
  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r));

  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // ── Security headers on every response ───────────────────────────────────
  // FIX: Add baseline security headers. These stop a large class of attacks
  // (clickjacking, MIME sniffing, XSS via scripts) with zero app changes.
  const res = NextResponse.next();
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  // SECURITY FIX [M-9]: Enable HSTS in production to prevent SSL stripping
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  }
  return res;
});

export const config = {
  // FIX: Exclude Next.js internals and static files explicitly
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
