import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Careers" };
const REQUIRED = ["careers:read", "careers:manage"];

export default async function AdminCareersPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Careers" requiredPermissions={REQUIRED} />;
  }

  const [positions, applications, newApplications] = await Promise.all([
    prisma.jobPosition.count({ where: { deletedAt: null } }),
    prisma.jobApplication.count(),
    prisma.jobApplication.count({ where: { status: "NEW" } }),
  ]);

  return (
    <AdminModulePlaceholder
      title="Careers"
      description="Quản lý tin tuyển dụng, hồ sơ ứng viên, tệp CV và trạng thái phỏng vấn."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("careers:"))}
      stats={[
        { label: "Vị trí tuyển dụng", value: positions },
        { label: "Tổng hồ sơ", value: applications },
        { label: "Hồ sơ mới", value: newApplications },
      ]}
    />
  );
}
