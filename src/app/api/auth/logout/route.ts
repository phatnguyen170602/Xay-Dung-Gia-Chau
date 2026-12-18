import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  getClearCookieHeader,
  revokeSession,
  isCsrfSafe,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    // CSRF: chỉ cho phép same-origin.
    if (!isCsrfSafe(request)) {
      return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
    }

    // Đọc token từ cookie header của request (tránh dùng cookies() trong Route Handler).
    const cookieHeader = request.headers.get("cookie") || "";
    const token = cookieHeader
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`))
      ?.split("=")[1];

    if (token) {
      // Thu hồi session trong database (không thể tái sử dụng).
      await revokeSession(token);
    }

    // Xóa authentication cookie qua header Set-Cookie.
    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": getClearCookieHeader(request.headers.get("host")),
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Đăng xuất thất bại. Vui lòng thử lại sau." },
      { status: 500 },
    );
  }
}
