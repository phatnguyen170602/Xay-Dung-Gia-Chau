import { Suspense } from "react";
import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import {
  getNewsFormOptions,
  listAdminPosts,
} from "@/modules/news/repository";
import { NewsListClient } from "@/components/admin/news/news-list-client";

export const metadata: Metadata = { title: "News" };

export default async function AdminNewsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
    categoryId?: string;
    sortBy?: string;
    sortDir?: string;
  }>;
}) {
  const session = await requireAdminSession();
  if (!hasPermission(session, "news:read")) {
    return (
      <AdminAccessDenied
        moduleName="News"
        requiredPermissions={["news:read"]}
      />
    );
  }

  const sp = await searchParams;
  const [listData, options] = await Promise.all([
    listAdminPosts({
      page: Number(sp.page || 1),
      pageSize: 10,
      search: sp.search,
      status: sp.status,
      categoryId: sp.categoryId,
      sortBy:
        sp.sortBy === "updatedAt" || sp.sortBy === "publishedAt"
          ? sp.sortBy
          : "createdAt",
      sortDir: sp.sortDir === "asc" ? "asc" : "desc",
    }),
    getNewsFormOptions(),
  ]);

  return (
    <Suspense fallback={null}>
      <NewsListClient
        items={listData.items}
        total={listData.total}
        page={listData.page}
        totalPages={listData.totalPages}
        categories={options.categories}
        permissions={{
          canCreate: hasPermission(session, "news:create"),
          canUpdate: hasPermission(session, "news:update"),
          canDelete: hasPermission(session, "news:delete"),
          canPublish: hasPermission(session, "news:publish"),
        }}
      />
    </Suspense>
  );
}
