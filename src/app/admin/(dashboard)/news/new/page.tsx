import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { getNewsFormOptions } from "@/modules/news/repository";
import { NewsFormClient } from "@/components/admin/news/news-form-client";

export const metadata: Metadata = { title: "Viết bài mới" };

export default async function AdminNewPostPage() {
  const session = await requireAdminSession();
  if (!hasPermission(session, "news:create")) {
    return (
      <AdminAccessDenied
        moduleName="Viết bài mới"
        requiredPermissions={["news:create"]}
      />
    );
  }

  const options = await getNewsFormOptions();

  return (
    <NewsFormClient
      mode="create"
      categories={options.categories}
      authors={options.authors}
      canPublish={hasPermission(session, "news:publish")}
      initialValues={{ authorId: session.user.id }}
    />
  );
}
