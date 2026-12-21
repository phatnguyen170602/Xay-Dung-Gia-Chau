import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Roles & Permissions" };
const REQUIRED = ["roles:manage"];

export default async function AdminRolesPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Roles & Permissions" requiredPermissions={REQUIRED} />;
  }

  const [roles, permissions] = await Promise.all([
    prisma.role.count(),
    prisma.permission.count(),
  ]);

  return (
    <AdminModulePlaceholder
      title="Roles & Permissions"
      description="Quản lý vai trò RBAC và ma trận phân quyền chi tiết cho hệ thống quản trị."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("roles:"))}
      stats={[
        { label: "Vai trò (Roles)", value: roles },
        { label: "Quyền (Permissions)", value: permissions },
      ]}
    />
  );
}
