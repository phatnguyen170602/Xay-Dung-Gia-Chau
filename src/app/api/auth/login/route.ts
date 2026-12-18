import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  DUMMY_PASSWORD_HASH,
  createSession,
  getSessionCookieHeader,
  getLoginRateLimit,
  recordLoginAttempt,
  clearLoginRateLimit,
  isCsrfSafe,
} from "@/lib/auth";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Tên đăng nhập là bắt buộc."),
  password: z.string().min(1, "Mật khẩu là bắt buộc."),
});

// Thông báo lỗi chung, KHÔNG tiết lộ username có tồn tại hay không.
const AUTH_ERROR = "Tên đăng nhập hoặc mật khẩu không chính xác.";
const RATE_LIMIT_ERROR =
  "Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau 15 phút.";

export async function POST(request: Request) {
  try {
    // CSRF: chỉ cho phép same-origin (trình duyệt cùng domain).
    if (!isCsrfSafe(request)) {
      return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }

    const { username, password } = parsed.data;

    const ip =
      (request as { ip?: string }).ip ??
      request.headers.get("x-forwarded-for") ??
      "unknown";
    const rateLimitKey = `login:${ip}:${username}`;

    if (!getLoginRateLimit(rateLimitKey).allowed) {
      return NextResponse.json({ error: RATE_LIMIT_ERROR }, { status: 429 });
    }

    // Luôn tra cứu user trước.
    const user = await prisma.user.findUnique({ where: { username } });

    // Luôn chạy bcrypt.compare (dùng dummy hash khi user không tồn tại) để
    // giảm thiểu timing attack và không phân biệt phản hồi.
    const passwordHash = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
    const isValid = await verifyPassword(password, passwordHash);

    if (!user || !isValid || !user.isActive) {
      recordLoginAttempt(rateLimitKey);
      return NextResponse.json({ error: AUTH_ERROR }, { status: 401 });
    }

    // Đăng nhập thành công: tạo session, xóa bộ đếm rate limit, cập nhật lastLoginAt.
    clearLoginRateLimit(rateLimitKey);

    const userAgent = request.headers.get("user-agent") ?? null;
    const session = await createSession({
      userId: user.id,
      ipAddress: ip,
      userAgent,
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          email: user.email ?? null,
          role: session.user.role,
          roleSlug: session.user.roleSlug,
          roles: session.user.roles,
          permissions: session.user.permissions,
        },
        expiresAt: session.expiresAt,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": getSessionCookieHeader(
            session.token!,
            session.expiresAt,
            request.headers.get("host"),
          ),
        },
      },
    );
  } catch (error: any) {
    console.error("LOGIN ERROR:", error?.message, error?.stack);
    return NextResponse.json(
      { error: error.message || "Đăng nhập thất bại. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
