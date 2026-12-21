import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/utils";

export interface PublicProjectItem {
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  location: string;
  investor: string;
  scale: string;
  startDate: string;
  completionDate: string;
  status: "COMPLETED" | "IN_PROGRESS" | "CONCEPT";
  featured: boolean;
  thumbnailUrl: string | null;
  summary: string;
  description: string;
  architecturalHighlights: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImageUrl?: string | null;
  images?: Array<{
    id: string;
    url: string;
    altText: string | null;
    caption: string | null;
  }>;
}

function formatDateLabel(d: Date | null, locale: Locale): string {
  if (!d) return locale === "en" ? "TBD" : "Đang cập nhật";
  return d.toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
    month: "2-digit",
    year: "numeric",
  });
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((x): x is string => typeof x === "string");
}

export async function getPublishedProjects(
  locale: Locale,
  options?: { featuredOnly?: boolean }
): Promise<PublicProjectItem[]> {
  const rows = await prisma.project.findMany({
    where: {
      deletedAt: null,
      publishStatus: "PUBLISHED",
      ...(options?.featuredOnly ? { featured: true } : {}),
    },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      slug: true,
      location: true,
      investor: true,
      constructionScale: true,
      startDate: true,
      completionDate: true,
      featured: true,
      projectStatus: true,
      thumbnailUrl: true,
      category: {
        select: { slug: true, nameVi: true, nameEn: true },
      },
      translations: {
        select: {
          locale: true,
          title: true,
          summary: true,
          description: true,
          highlights: true,
          seoTitle: true,
          seoDescription: true,
          ogImageUrl: true,
        },
      },
    },
  });

  return rows.map((row) => {
    const tr =
      row.translations.find((t) => t.locale === locale) ??
      row.translations.find((t) => t.locale === "vi") ??
      row.translations[0];

    return {
      slug: row.slug,
      title: tr?.title || row.slug,
      categorySlug: row.category.slug,
      categoryName: locale === "en" ? row.category.nameEn : row.category.nameVi,
      location: row.location,
      investor:
        row.investor || (locale === "en" ? "Private Client" : "Chủ đầu tư"),
      scale:
        row.constructionScale ||
        (locale === "en" ? "Custom Design" : "Theo hồ sơ thiết kế"),
      startDate: formatDateLabel(row.startDate, locale),
      completionDate: formatDateLabel(row.completionDate, locale),
      status: row.projectStatus,
      featured: row.featured,
      thumbnailUrl: row.thumbnailUrl,
      summary: tr?.summary || "",
      description: tr?.description || "",
      architecturalHighlights: toStringArray(tr?.highlights),
      seoTitle: tr?.seoTitle,
      seoDescription: tr?.seoDescription,
      ogImageUrl: tr?.ogImageUrl,
    };
  });
}

export async function getPublishedProjectBySlug(
  locale: Locale,
  slug: string
): Promise<PublicProjectItem | null> {
  const row = await prisma.project.findFirst({
    where: {
      slug,
      deletedAt: null,
      publishStatus: "PUBLISHED",
    },
    select: {
      slug: true,
      location: true,
      investor: true,
      constructionScale: true,
      startDate: true,
      completionDate: true,
      featured: true,
      projectStatus: true,
      thumbnailUrl: true,
      category: {
        select: { slug: true, nameVi: true, nameEn: true },
      },
      translations: {
        select: {
          locale: true,
          title: true,
          summary: true,
          description: true,
          highlights: true,
          seoTitle: true,
          seoDescription: true,
          ogImageUrl: true,
        },
      },
      images: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          url: true,
          altText: true,
          captionVi: true,
          captionEn: true,
        },
      },
    },
  });

  if (!row) return null;

  const tr =
    row.translations.find((t) => t.locale === locale) ??
    row.translations.find((t) => t.locale === "vi") ??
    row.translations[0];

  return {
    slug: row.slug,
    title: tr?.title || row.slug,
    categorySlug: row.category.slug,
    categoryName: locale === "en" ? row.category.nameEn : row.category.nameVi,
    location: row.location,
    investor:
      row.investor || (locale === "en" ? "Private Client" : "Chủ đầu tư"),
    scale:
      row.constructionScale ||
      (locale === "en" ? "Custom Design" : "Theo hồ sơ thiết kế"),
    startDate: formatDateLabel(row.startDate, locale),
    completionDate: formatDateLabel(row.completionDate, locale),
    status: row.projectStatus,
    featured: row.featured,
    thumbnailUrl: row.thumbnailUrl,
    summary: tr?.summary || "",
    description: tr?.description || "",
    architecturalHighlights: toStringArray(tr?.highlights),
    seoTitle: tr?.seoTitle,
    seoDescription: tr?.seoDescription,
    ogImageUrl: tr?.ogImageUrl,
    images: row.images.map((img) => ({
      id: img.id,
      url: img.url,
      altText: img.altText,
      caption: locale === "en" ? img.captionEn : img.captionVi,
    })),
  };
}

export async function getPublishedProjectSlugs(): Promise<string[]> {
  const rows = await prisma.project.findMany({
    where: { deletedAt: null, publishStatus: "PUBLISHED" },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}
