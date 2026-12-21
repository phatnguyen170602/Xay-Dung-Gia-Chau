import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import {
  getAdminProjectById,
  getProjectCategories,
} from "@/modules/projects/repository";
import { ProjectFormClient } from "@/components/admin/projects/project-form-client";

export const metadata: Metadata = { title: "Chỉnh sửa dự án" };

function toDateInput(d: Date | null): string {
  if (!d) return "";
  return d.toISOString().slice(0, 10);
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((x): x is string => typeof x === "string");
}

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSession();
  if (!hasPermission(session, "projects:update")) {
    return (
      <AdminAccessDenied
        moduleName="Chỉnh sửa dự án"
        requiredPermissions={["projects:update"]}
      />
    );
  }

  const { id } = await params;
  const [project, categories] = await Promise.all([
    getAdminProjectById(id),
    getProjectCategories(),
  ]);

  if (!project) {
    notFound();
  }

  const vi = project.translations.find((t) => t.locale === "vi");
  const en = project.translations.find((t) => t.locale === "en");

  const publishStatus =
    project.publishStatus === "PUBLISHED" || project.publishStatus === "ARCHIVED"
      ? project.publishStatus
      : "DRAFT";

  return (
    <ProjectFormClient
      mode="edit"
      projectId={project.id}
      categories={categories}
      canPublish={hasPermission(session, "projects:publish")}
      initialValues={{
        slug: project.slug,
        categoryId: project.categoryId,
        location: project.location,
        investor: project.investor ?? "",
        constructionScale: project.constructionScale ?? "",
        startDate: toDateInput(project.startDate),
        completionDate: toDateInput(project.completionDate),
        featured: project.featured,
        projectStatus: project.projectStatus,
        publishStatus,
        thumbnailUrl: project.thumbnailUrl ?? "",
        titleVi: vi?.title ?? "",
        summaryVi: vi?.summary ?? "",
        descriptionVi: vi?.description ?? "",
        highlightsVi: toStringArray(vi?.highlights),
        seoTitleVi: vi?.seoTitle ?? "",
        seoDescriptionVi: vi?.seoDescription ?? "",
        ogImageUrlVi: vi?.ogImageUrl ?? "",
        titleEn: en?.title ?? "",
        summaryEn: en?.summary ?? "",
        descriptionEn: en?.description ?? "",
        highlightsEn: toStringArray(en?.highlights),
        seoTitleEn: en?.seoTitle ?? "",
        seoDescriptionEn: en?.seoDescription ?? "",
        ogImageUrlEn: en?.ogImageUrl ?? "",
        images: project.images.map((img) => ({
          mediaId: img.mediaId,
          url: img.url,
          altText: img.altText ?? "",
          captionVi: img.captionVi ?? "",
          captionEn: img.captionEn ?? "",
          sortOrder: img.sortOrder,
        })),
      }}
    />
  );
}
