import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Projects" };
const REQUIRED = ["projects:read", "projects:create", "projects:update", "projects:delete", "projects:publish"];

export default async function AdminProjectsPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Projects" requiredPermissions={REQUIRED} />;
  }

  const [total, published, draft] = await Promise.all([
    prisma.project.count({ where: { deletedAt: null } }),
    prisma.project.count({ where: { deletedAt: null, publishStatus: "PUBLISHED" } }),
    prisma.project.count({ where: { deletedAt: null, publishStatus: "DRAFT" } }),
  ]);

  return (
    <AdminModulePlaceholder
      title="Projects"
      description="Quản lý dự án xây dựng, danh mục công trình, thư viện ảnh, nội dung song ngữ và SEO."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("projects:"))}
      stats={[
        { label: "Tổng dự án", value: total },
        { label: "Đã xuất bản", value: published },
        { label: "Bản nháp", value: draft },
      ]}
    />
  );
}
