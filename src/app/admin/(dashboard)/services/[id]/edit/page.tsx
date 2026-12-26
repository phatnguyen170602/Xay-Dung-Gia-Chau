import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import {
  getAdminServiceById,
  getServiceCategories,
} from "@/modules/services/repository";
import { ServiceFormClient } from "@/components/admin/services/service-form-client";

export const metadata: Metadata = { title: "Chỉnh sửa dịch vụ" };

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((x): x is string => typeof x === "string");
}

export default async function AdminEditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSession();
  if (!hasPermission(session, "services:manage")) {
    return (
      <AdminAccessDenied
        moduleName="Chỉnh sửa dịch vụ"
        requiredPermissions={["services:manage"]}
      />
    );
  }

  const { id } = await params;
  const [service, categories] = await Promise.all([
    getAdminServiceById(id),
    getServiceCategories(),
  ]);

  if (!service) {
    notFound();
  }

  const vi = service.translations.find((t) => t.locale === "vi");
  const en = service.translations.find((t) => t.locale === "en");

  return (
    <ServiceFormClient
      mode="edit"
      serviceId={service.id}
      categories={categories}
      initialValues={{
        slug: service.slug,
        code: service.code,
        categoryId: service.categoryId,
        timelineVi: service.timelineVi ?? "",
        timelineEn: service.timelineEn ?? "",
        featured: service.featured,
        publishStatus: service.publishStatus,
        thumbnailUrl: service.thumbnailUrl ?? "",
        sortOrder: service.sortOrder,
        titleVi: vi?.title ?? "",
        shortDescriptionVi: vi?.shortDescription ?? "",
        fullDescriptionVi: vi?.fullDescription ?? "",
        deliverablesVi: toStringArray(vi?.deliverables),
        seoTitleVi: vi?.seoTitle ?? "",
        seoDescriptionVi: vi?.seoDescription ?? "",
        ogImageUrlVi: vi?.ogImageUrl ?? "",
        titleEn: en?.title ?? "",
        shortDescriptionEn: en?.shortDescription ?? "",
        fullDescriptionEn: en?.fullDescription ?? "",
        deliverablesEn: toStringArray(en?.deliverables),
        seoTitleEn: en?.seoTitle ?? "",
        seoDescriptionEn: en?.seoDescription ?? "",
        ogImageUrlEn: en?.ogImageUrl ?? "",
      }}
    />
  );
}
