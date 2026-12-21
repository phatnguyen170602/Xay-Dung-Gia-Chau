import { Suspense } from "react";
import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import {
  getProjectCategories,
  listAdminProjects,
} from "@/modules/projects/repository";
import { ProjectListClient } from "@/components/admin/projects/project-list-client";

export const metadata: Metadata = { title: "Projects" };
const REQUIRED = ["projects:read"];

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    publishStatus?: string;
    projectStatus?: string;
    categoryId?: string;
    sortBy?: string;
    sortDir?: string;
  }>;
}) {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return (
      <AdminAccessDenied moduleName="Projects" requiredPermissions={REQUIRED} />
    );
  }

  const sp = await searchParams;
  const [listData, categories] = await Promise.all([
    listAdminProjects({
      page: Number(sp.page || 1),
      pageSize: 10,
      search: sp.search,
      publishStatus: sp.publishStatus,
      projectStatus: sp.projectStatus,
      categoryId: sp.categoryId,
      sortBy:
        sp.sortBy === "updatedAt"
          ? "updatedAt"
          : "createdAt",
      sortDir: sp.sortDir === "asc" ? "asc" : "desc",
    }),
    getProjectCategories(),
  ]);

  return (
    <Suspense fallback={null}>
      <ProjectListClient
        items={listData.items}
        total={listData.total}
        page={listData.page}
        pageSize={listData.pageSize}
        totalPages={listData.totalPages}
        categories={categories}
        permissions={{
          canCreate: hasPermission(session, "projects:create"),
          canUpdate: hasPermission(session, "projects:update"),
          canDelete: hasPermission(session, "projects:delete"),
          canPublish: hasPermission(session, "projects:publish"),
        }}
      />
    </Suspense>
  );
}
