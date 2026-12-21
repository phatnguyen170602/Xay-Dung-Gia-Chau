import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { getProjectCategories } from "@/modules/projects/repository";
import { ProjectFormClient } from "@/components/admin/projects/project-form-client";

export const metadata: Metadata = { title: "Tạo dự án mới" };

export default async function AdminNewProjectPage() {
  const session = await requireAdminSession();
  if (!hasPermission(session, "projects:create")) {
    return (
      <AdminAccessDenied
        moduleName="Tạo dự án"
        requiredPermissions={["projects:create"]}
      />
    );
  }

  const categories = await getProjectCategories();

  return (
    <ProjectFormClient
      mode="create"
      categories={categories}
      canPublish={hasPermission(session, "projects:publish")}
    />
  );
}
