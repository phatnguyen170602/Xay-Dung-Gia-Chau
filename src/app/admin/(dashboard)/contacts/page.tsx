import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Contacts" };
const REQUIRED = ["contacts:read", "contacts:manage"];

export default async function AdminContactsPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Contacts" requiredPermissions={REQUIRED} />;
  }

  const [total, newCount] = await Promise.all([
    prisma.contact.count(),
    prisma.contact.count({ where: { status: { code: "NEW" } } }),
  ]);

  return (
    <AdminModulePlaceholder
      title="Contacts"
      description="Mini CRM quản lý yêu cầu tư vấn khách hàng, phân công nhân sự và ghi chú nội bộ."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("contacts:"))}
      stats={[
        { label: "Tổng liên hệ", value: total },
        { label: "Mới tiếp nhận", value: newCount },
      ]}
    />
  );
}
