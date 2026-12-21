import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Media Library" };
const REQUIRED = ["media:read", "media:upload", "media:delete"];

export default async function AdminMediaPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Media Library" requiredPermissions={REQUIRED} />;
  }

  const [files, folders] = await Promise.all([
    prisma.media.count({ where: { deletedAt: null } }),
    prisma.mediaFolder.count(),
  ]);

  return (
    <AdminModulePlaceholder
      title="Media Library"
      description="Quản lý hình ảnh, tài liệu và thư mục lưu trữ trên Supabase Storage."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("media:"))}
      stats={[
        { label: "Tệp tin", value: files },
        { label: "Thư mục", value: folders },
      ]}
    />
  );
}
