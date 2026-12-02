// proxy.ts (jika memakai middleware.ts, ganti nama fungsi proxy menjadi middleware)
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const AUTH_ROUTES = ["/login", "/register"];
const AUTHENTICATED_CUSTOMER_PREFIXES = [
  "/reservations",
  "/surveys",
  "/messages",
  "/conversations",
  "/profile",
  "/become-owner",
];

function getDefaultRedirectByRole(role?: string): string {
  if (role === "ADMIN") return "/admin";
  if (role === "OWNER") return "/owner";
  return "/villas";
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 0. Alihkan akses langsung ke root "/" menuju katalog "/villas"
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/villas", req.url));
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const role = token?.role as string | undefined;

  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // 1. Pengguna yang sudah login dialihkan dari /login & /register sesuai role
  if (isAuthPage) {
    if (token) {
      return NextResponse.redirect(
        new URL(getDefaultRedirectByRole(role), req.url)
      );
    }
    return NextResponse.next();
  }

  // 2. Proteksi ketat Portal Admin (/admin/*)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "ADMIN") {
      return NextResponse.redirect(
        new URL(getDefaultRedirectByRole(role), req.url)
      );
    }
    return NextResponse.next();
  }

  // 3. Proteksi ketat Portal Owner (/owner/*)
  if (pathname === "/owner" || pathname.startsWith("/owner/")) {
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    if (role !== "OWNER") {
      return NextResponse.redirect(new URL("/become-owner", req.url));
    }
    return NextResponse.next();
  }

  // 4. Proteksi rute transaksi, survey, dan pesan (butuh autentikasi)
  const requiresAuth = AUTHENTICATED_CUSTOMER_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (requiresAuth && !token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/register",
    "/admin/:path*",
    "/owner/:path*",
    "/reservations/:path*",
    "/surveys/:path*",
    "/messages/:path*",
    "/conversations/:path*",
    "/profile/:path*",
    "/become-owner/:path*",
  ],
};