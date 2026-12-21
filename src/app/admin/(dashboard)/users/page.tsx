import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Users" };
const REQUIRED = ["users:manage"];

export default async function AdminUsersPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Users" requiredPermissions={REQUIRED} />;
  }

  const [total, active] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, isActive: true } }),
  ]);

  return (
    <AdminModulePlaceholder
      title="Users"
      description="Quản lý tài khoản nhân sự nội bộ, trạng thái hoạt động và phân vai trò."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("users:"))}
      stats={[
        { label: "Tổng người dùng", value: total },
        { label: "Đang hoạt động", value: active },
      ]}
    />
  );
}
