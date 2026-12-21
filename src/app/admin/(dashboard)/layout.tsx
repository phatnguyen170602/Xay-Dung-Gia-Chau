import type { Metadata } from "next";
import {
  getAdminNotifications,
  getAdminUserProfile,
  getAuthorizedAdminNav,
  requireAdminSession,
} from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard | Gia Chau Construction",
    template: "%s | Admin · Gia Chau",
  },
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();
  const navItems = getAuthorizedAdminNav(session);
  const [user, notifications] = await Promise.all([
    getAdminUserProfile(session),
    getAdminNotifications(session),
  ]);

  return (
    <AdminShell user={user} navItems={navItems} notifications={notifications}>
      {children}
    </AdminShell>
  );
}
