import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "SEO Management" };
const REQUIRED = ["seo:manage"];

export default async function AdminSeoPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="SEO Management" requiredPermissions={REQUIRED} />;
  }

  const [seoEntries, redirects] = await Promise.all([
    prisma.seoMetadata.count(),
    prisma.redirect.count({ where: { isActive: true } }),
  ]);

  return (
    <AdminModulePlaceholder
      title="SEO Management"
      description="Quản lý thẻ Meta, Open Graph, Canonical, Robots và điều hướng URL (Redirects)."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("seo:"))}
      stats={[
        { label: "Bản ghi SEO", value: seoEntries },
        { label: "Redirects hoạt động", value: redirects },
      ]}
    />
  );
}
