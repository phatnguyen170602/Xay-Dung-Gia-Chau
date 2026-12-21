import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Services" };
const REQUIRED = ["services:read", "services:manage"];

export default async function AdminServicesPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Services" requiredPermissions={REQUIRED} />;
  }

  const [total, categories] = await Promise.all([
    prisma.service.count({ where: { deletedAt: null } }),
    prisma.serviceCategory.count(),
  ]);

  return (
    <AdminModulePlaceholder
      title="Services"
      description="Quản lý dịch vụ thiết kế, thi công phần thô, hoàn thiện, nội thất và pháp lý xây dựng."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("services:"))}
      stats={[
        { label: "Dịch vụ", value: total },
        { label: "Danh mục dịch vụ", value: categories },
      ]}
    />
  );
}
