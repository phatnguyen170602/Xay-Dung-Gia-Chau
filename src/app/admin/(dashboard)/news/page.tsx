import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "News" };
const REQUIRED = ["news:read", "news:create", "news:update", "news:delete", "news:publish"];

export default async function AdminNewsPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="News" requiredPermissions={REQUIRED} />;
  }

  const [total, published, draft] = await Promise.all([
    prisma.post.count({ where: { deletedAt: null } }),
    prisma.post.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
    prisma.post.count({ where: { deletedAt: null, status: "DRAFT" } }),
  ]);

  return (
    <AdminModulePlaceholder
      title="News"
      description="Quản lý bài viết tin tức, cẩm nang kỹ thuật, danh mục, thẻ và lịch xuất bản."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("news:"))}
      stats={[
        { label: "Tổng bài viết", value: total },
        { label: "Đã xuất bản", value: published },
        { label: "Bản nháp", value: draft },
      ]}
    />
  );
}
