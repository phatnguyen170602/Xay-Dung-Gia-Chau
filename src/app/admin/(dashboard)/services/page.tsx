import { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/auth";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { ServiceListClient } from "@/components/admin/services/service-list-client";
import { listAdminServices } from "@/modules/services/repository";

export const metadata: Metadata = { title: "Services" };
const REQUIRED = ["services:read", "services:manage"];

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    publishStatus?: string;
    categoryId?: string;
    sortBy?: string;
    sortDir?: string;
  }>;
}) {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return (
      <AdminAccessDenied moduleName="Services" requiredPermissions={REQUIRED} />
    );
  }

  const sp = await searchParams;
  const page = Number(sp.page || 1);
  const pageSize = Number(sp.pageSize || 10);
  const search = sp.search || "";
  const publishStatus = sp.publishStatus || "";
  const categoryId = sp.categoryId || "";
  const sortBy =
    sp.sortBy === "updatedAt" || sp.sortBy === "title"
      ? sp.sortBy
      : "createdAt";
  const sortDir = sp.sortDir === "asc" ? "asc" : "desc";

  const [data, categories] = await Promise.all([
    listAdminServices({
      page,
      pageSize,
      search,
      publishStatus,
      categoryId,
      sortBy,
      sortDir,
    }),
    prisma.serviceCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, nameVi: true },
    }),
  ]);

  const canManage = hasPermission(session, "services:manage");

  return (
    <Suspense fallback={null}>
      <ServiceListClient
        items={data.items}
        total={data.total}
        page={data.page}
        pageSize={data.pageSize}
        totalPages={data.totalPages}
        categories={categories}
        permissions={{
          canCreate: canManage,
          canUpdate: canManage,
          canDelete: canManage,
          canPublish: canManage,
        }}
      />
    </Suspense>
  );
}
