import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { randomBytes, createHash } from "crypto";

export const SESSION_COOKIE_NAME = "giachau_session";
export const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60; // 7 ngày
export const SESSION_DURATION_MS = SESSION_DURATION_SECONDS * 1000;
const BCRYPT_SALT_ROUNDS = 12;

// ==========================================
// 1. PASSWORD (bcrypt)
// ==========================================

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Dummy hash dùng khi không tìm thấy user, nhằm chống timing attack
// (luôn chạy bcrypt.compare dù username có tồn tại hay không).
export const DUMMY_PASSWORD_HASH =
  "$2b$12$dummyhashforusernotfound.....................";

// ==========================================
// 2. SESSION TOKEN (database-backed)
// ==========================================

export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// ==========================================
// 3. COOKIE (header strings, dùng trong Route Handler)
// ==========================================

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

/** Kiểm tra request có chạy trên localhost (dev) hay không. */
function isLocalhostHost(host: string | null): boolean {
  if (!host) return false;
  const hostname = host.split(":")[0];
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

/** Trả về giá trị header Set-Cookie cho session token. Dùng trong Route Handler. */
export function getSessionCookieHeader(
  token: string,
  expires: Date,
  requestHost: string | null = null,
): string {
  const secure = isProduction() && !isLocalhostHost(requestHost) ? " Secure" : "";
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Path=/; Max-Age=${SESSION_DURATION_SECONDS}; Expires=${expires.toUTCString()}; SameSite=Lax${secure}`;
}

/** Trả về giá trị header Set-Cookie để xóa session cookie. Dùng trong Route Handler. */
export function getClearCookieHeader(requestHost: string | null = null): string {
  const secure = isProduction() && !isLocalhostHost(requestHost) ? " Secure" : "";
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secure}`;
}

// ==========================================
// 4. SESSION CRUD
// ==========================================

type UserWithRoles = Prisma.UserGetPayload<{
  include: {
    userRoles: {
      include: {
        role: {
          include: { rolePermissions: { include: { permission: true } } };
        };
      };
    };
  };
}>;

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string | null;
  role: string;
  roleSlug: string;
  roles: Array<{ name: string; slug: string }>;
  permissions: string[];
  isSuperAdmin: boolean;
}

export interface AuthSession {
  token?: string;
  user: AuthUser;
  sessionId: string;
  expiresAt: Date;
}

/** Tạo phiên mới, lưu vào DB. Trả về token để Route Handler gán cookie. */
export async function createSession({
  userId,
  ipAddress,
  userAgent,
}: {
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<AuthSession> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const session = await prisma.session.create({
    data: {
      userId,
      tokenHash,
      ipAddress: ipAddress ?? null,
      userAgent: userAgent ?? null,
      expiresAt,
    },
  });

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      userRoles: {
        include: {
          role: {
            include: { rolePermissions: { include: { permission: true } } },
          },
        },
      },
    },
  });

  return {
    token,
    user: await buildAuthUser(user),
    sessionId: session.id,
    expiresAt,
  };
}

/** Xác thực session từ token cookie. Trả về null nếu không hợp lệ / hết hạn / bị khóa. */
export async function getSession(token: string | null): Promise<AuthSession | null> {
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const now = new Date();

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          userRoles: {
            include: {
              role: {
                include: {
                  rolePermissions: {
                    include: { permission: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt < now) return null;

  const user = session.user;
  if (!user || !user.isActive) return null;

  const authUser = await buildAuthUser(user);
  return {
    user: authUser,
    sessionId: session.id,
    expiresAt: session.expiresAt,
  };
}

/** Thu hồi một phiên (dùng khi logout). */
export async function revokeSession(token: string): Promise<void> {
  const tokenHash = hashSessionToken(token);
  await prisma.session.deleteMany({ where: { tokenHash } });
}

/** Thu hồi toàn bộ phiên của một user (dùng khi cần đối xử khẩn cấp). */
export async function revokeAllUserSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}

/** Kiểm tra quyền (RBAC). Super Admin được quyền tất cả. */
export function hasPermission(session: AuthSession | null, permission: string): boolean {
  if (!session) return false;
  if (session.user.isSuperAdmin) return true;
  return session.user.permissions.includes(permission);
}

async function buildAuthUser(user: UserWithRoles | null): Promise<AuthUser> {
  const u = user;
  if (!u) {
    throw new Error("User not found when building auth session.");
  }

  const roles = u.userRoles.map((ur) => ur.role);
  const permissions = Array.from(
    new Set(roles.flatMap((r) => r.rolePermissions.map((rp) => rp.permission.code)))
  );
  const primaryRole = roles[0];
  const isSuperAdmin = roles.some((r) => r.slug === "super-admin");

  return {
    id: u.id,
    username: u.username,
    fullName: u.fullName,
    email: u.email ?? null,
    role: primaryRole?.name ?? "",
    roleSlug: primaryRole?.slug ?? "",
    roles: roles.map((r) => ({ name: r.name, slug: r.slug })),
    permissions,
    isSuperAdmin,
  };
}

// ==========================================
// 5. RATE LIMITING (login, in-memory)
// ==========================================

interface LoginAttemptRecord {
  count: number;
  firstAttempt: number;
}

const loginAttempts = new Map<string, LoginAttemptRecord>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 phút
const RATE_LIMIT_MAX_ATTEMPTS = 5; // tối đa 5 lần mỗi cửa sổ

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/** Kiểm tra (không tăng bộ đếm) xem key này còn được thử đăng nhập không. */
export function getLoginRateLimit(key: string): RateLimitResult {
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (!record || now - record.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX_ATTEMPTS,
      resetAt: new Date(now + RATE_LIMIT_WINDOW_MS),
    };
  }

  const remaining = Math.max(0, RATE_LIMIT_MAX_ATTEMPTS - record.count);
  return {
    allowed: record.count < RATE_LIMIT_MAX_ATTEMPTS,
    remaining,
    resetAt: new Date(record.firstAttempt + RATE_LIMIT_WINDOW_MS),
  };
}

/** Ghi nhận một lần thử đăng nhập (tăng bộ đếm). */
export function recordLoginAttempt(key: string): void {
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (!record || now - record.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, firstAttempt: now });
    return;
  }
  record.count += 1;
}

/** Xóa bộ đếm rate limit của key (khi đăng nhập thành công). */
export function clearLoginRateLimit(key: string): void {
  loginAttempts.delete(key);
}

// ==========================================
// 6. CSRF (Origin / Referer)
// ==========================================

/**
 * Kiểm tra request có phải là same-origin (dùng cho các thao tác thay đổi trạng thái:
 * login, logout...). Chặn request cross-origin nhằm giảm rủi ro CSRF khi dùng
 * cookie HTTP-only. So sánh host (không tính scheme) để cho phép cả HTTP và HTTPS
 * trên cùng domain trong môi trường dev/staging.
 */
export function isCsrfSafe(request: Request): boolean {
  const host = request.headers.get("host");
  if (!host) return false;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) return false;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refererHost = new URL(referer).host;
      if (refererHost !== host) return false;
    } catch {
      return false;
    }
  }

  return true;
}


