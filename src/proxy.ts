import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Gate every /admin page behind a session (except /admin/login).
 * API routes under /api/admin enforce auth + roles themselves and answer with JSON 401/403.
 */
export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const isLogin = pathname === "/admin/login";
  const signedIn = Boolean(req.auth?.user);

  if (!signedIn && !isLogin) {
    const login = new URL("/admin/login", req.nextUrl);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }

  if (signedIn && isLogin) {
    return NextResponse.redirect(new URL("/admin/dashboard", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
