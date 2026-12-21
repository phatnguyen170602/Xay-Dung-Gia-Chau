import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Website Settings" };
const REQUIRED = ["settings:manage"];

export default async function AdminSettingsPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Website Settings" requiredPermissions={REQUIRED} />;
  }

  const [settingsCount, menuCount] = await Promise.all([
    prisma.websiteSetting.count(),
    prisma.navigationMenu.count(),
  ]);

  return (
    <AdminModulePlaceholder
      title="Website Settings"
      description="Cấu hình thông tin công ty, hotline, địa chỉ, liên kết mạng xã hội và menu điều hướng."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("settings:"))}
      stats={[
        { label: "Cấu hình hệ thống", value: settingsCount },
        { label: "Mục điều hướng", value: menuCount },
      ]}
    />
  );
}
