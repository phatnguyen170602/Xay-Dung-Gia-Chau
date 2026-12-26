import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { getServiceCategories } from "@/modules/services/repository";
import { ServiceFormClient } from "@/components/admin/services/service-form-client";

export const metadata: Metadata = { title: "Tạo dịch vụ mới" };

export default async function AdminNewServicePage() {
  const session = await requireAdminSession();
  if (!hasPermission(session, "services:manage")) {
    return (
      <AdminAccessDenied
        moduleName="Tạo dịch vụ"
        requiredPermissions={["services:manage"]}
      />
    );
  }

  const categories = await getServiceCategories();

  return <ServiceFormClient mode="create" categories={categories} />;
}
