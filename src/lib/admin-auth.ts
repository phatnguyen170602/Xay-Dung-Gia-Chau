import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE_NAME,
  getSession,
  hasPermission,
  type AuthSession,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ADMIN_NAV_ITEMS, type AdminNavItem } from "@/config/admin-nav";

export interface AdminUserProfile {
  id: string;
  username: string;
  fullName: string;
  email: string | null;
  avatar: string | null;
  role: string;
  roleSlug: string;
  roles: Array<{ name: string; slug: string }>;
  permissions: string[];
  isSuperAdmin: boolean;
}

export interface AdminNotificationItem {
  id: string;
  title: string;
  description: string;
  href: string;
  count: number;
}

export async function getCurrentAdminSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
  return getSession(token);
}

export async function requireAdminSession(): Promise<AuthSession> {
  const session = await getCurrentAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export function hasAnyAdminPermission(
  session: AuthSession | null,
  requiredPermissions: string[]
): boolean {
  if (!session) return false;
  if (requiredPermissions.length === 0) return true;
  if (session.user.isSuperAdmin) return true;
  return requiredPermissions.some((perm) => hasPermission(session, perm));
}

export function getAuthorizedAdminNav(session: AuthSession): AdminNavItem[] {
  return ADMIN_NAV_ITEMS.filter((item) =>
    hasAnyAdminPermission(session, item.requiredPermissions)
  );
}

export async function getAdminUserProfile(
  session: AuthSession
): Promise<AdminUserProfile> {
  const userRecord = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { avatar: true },
  });

  return {
    ...session.user,
    avatar: userRecord?.avatar ?? null,
  };
}

export async function getAdminNotifications(
  session: AuthSession
): Promise<AdminNotificationItem[]> {
  const items: AdminNotificationItem[] = [];

  if (hasAnyAdminPermission(session, ["contacts:read", "contacts:manage"])) {
    const newContacts = await prisma.contact.count({
      where: { status: { code: "NEW" } },
    });
    if (newContacts > 0) {
      items.push({
        id: "new-contacts",
        title: "Liên hệ mới",
        description: `${newContacts} yêu cầu tư vấn đang chờ xử lý`,
        href: "/admin/contacts",
        count: newContacts,
      });
    }
  }

  if (hasAnyAdminPermission(session, ["careers:read", "careers:manage"])) {
    const newApplications = await prisma.jobApplication.count({
      where: { status: "NEW" },
    });
    if (newApplications > 0) {
      items.push({
        id: "new-applications",
        title: "Hồ sơ ứng tuyển mới",
        description: `${newApplications} ứng viên chưa được xem xét`,
        href: "/admin/careers",
        count: newApplications,
      });
    }
  }

  return items;
}
