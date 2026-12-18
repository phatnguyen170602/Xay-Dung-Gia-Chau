import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";

const PUBLIC_FILE = /\.(.*)$/;

// Tên cookie phải khớp với SESSION_COOKIE_NAME trong src/lib/auth.ts.
// Định nghĩa cục bộ ở đây để tránh kéo prisma/pg (không chạy được trên Edge) vào middleware.
const SESSION_COOKIE_NAME = "giachau_session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Xác thực cho khu vực /admin (cookie-presence based redirect;
  // kiểm tra toàn phiên bằng DB thực hiện ở API Route và trang server-side).
  if (pathname.startsWith("/admin")) {
    const cookieStore = await cookies();
    const hasSession = Boolean(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    const isLoginPage = pathname === "/admin/login";

    if (!hasSession) {
      if (isLoginPage) return NextResponse.next();
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    if (isLoginPage) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return NextResponse.next();
  }

  if (pathname === "/vi" || pathname.startsWith("/vi/")) {
    const cleanPath = pathname.replace(/^\/vi/, "") || "/";
    return NextResponse.redirect(new URL(cleanPath, request.url));
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/vi" : `/vi${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
