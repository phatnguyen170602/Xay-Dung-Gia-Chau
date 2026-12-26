import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/utils";

export interface PublicServiceItem {
  slug: string;
  code: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  timeline: string;
  featured: boolean;
  publishStatus: string;
  thumbnailUrl: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImageUrl?: string | null;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((x): x is string => typeof x === "string");
}

export async function getPublishedServices(
  locale: Locale
): Promise<PublicServiceItem[]> {
  const rows = await prisma.service.findMany({
    where: {
      deletedAt: null,
      publishStatus: "PUBLISHED",
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: {
      slug: true,
      code: true,
      featured: true,
      thumbnailUrl: true,
      timelineVi: true,
      timelineEn: true,
      translations: {
        select: {
          locale: true,
          title: true,
          shortDescription: true,
          fullDescription: true,
          deliverables: true,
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
      code: row.code,
      title: tr?.title || row.slug,
      shortDescription: tr?.shortDescription || "",
      fullDescription: tr?.fullDescription || "",
      deliverables: toStringArray(tr?.deliverables),
      timeline: (locale === "en" ? row.timelineEn : row.timelineVi) ?? "",
      featured: row.featured,
      publishStatus: "PUBLISHED",
      thumbnailUrl: row.thumbnailUrl,
    };
  });
}

export async function getPublishedServiceBySlug(
  locale: Locale,
  slug: string
): Promise<PublicServiceItem | null> {
  const row = await prisma.service.findFirst({
    where: {
      slug,
      deletedAt: null,
      publishStatus: "PUBLISHED",
    },
    select: {
      slug: true,
      code: true,
      featured: true,
      thumbnailUrl: true,
      timelineVi: true,
      timelineEn: true,
      translations: {
        select: {
          locale: true,
          title: true,
          shortDescription: true,
          fullDescription: true,
          deliverables: true,
          seoTitle: true,
          seoDescription: true,
          ogImageUrl: true,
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
    code: row.code,
    title: tr?.title || row.slug,
    shortDescription: tr?.shortDescription || "",
    fullDescription: tr?.fullDescription || "",
    deliverables: toStringArray(tr?.deliverables),
    timeline: (locale === "en" ? row.timelineEn : row.timelineVi) ?? "",
    featured: row.featured,
    publishStatus: "PUBLISHED",
    thumbnailUrl: row.thumbnailUrl,
    seoTitle: tr?.seoTitle,
    seoDescription: tr?.seoDescription,
    ogImageUrl: tr?.ogImageUrl,
  };
}

export async function getPublishedServiceSlugs(): Promise<string[]> {
  const rows = await prisma.service.findMany({
    where: { deletedAt: null, publishStatus: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}
