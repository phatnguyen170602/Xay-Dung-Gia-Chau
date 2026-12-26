import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/utils";
import { sanitizeRichHtml } from "@/modules/news/sanitize";

export interface PublicNewsItem {
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  publishedAt: string;
  readTime: number;
  excerpt: string;
  contentHtml: string;
  thumbnailUrl: string | null;
  authorName: string | null;
  tags: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImageUrl?: string | null;
}

function publishedPostWhere(): Prisma.PostWhereInput {
  const now = new Date();
  return {
    deletedAt: null,
    OR: [
      { status: "PUBLISHED" },
      { status: "SCHEDULED", scheduledAt: { lte: now } },
    ],
  };
}

function formatDate(d: Date | null, locale: Locale): string {
  if (!d) return "";
  return d.toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export async function getPublishedNews(
  locale: Locale,
  options?: { limit?: number }
): Promise<PublicNewsItem[]> {
  const rows = await prisma.post.findMany({
    where: publishedPostWhere(),
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    ...(options?.limit ? { take: options.limit } : {}),
    select: {
      slug: true,
      thumbnailUrl: true,
      readTime: true,
      publishedAt: true,
      scheduledAt: true,
      createdAt: true,
      category: { select: { slug: true, nameVi: true, nameEn: true } },
      author: { select: { fullName: true } },
      translations: {
        select: {
          locale: true,
          title: true,
          excerpt: true,
          content: true,
          seoTitle: true,
          seoDescription: true,
          ogImageUrl: true,
        },
      },
      tags: {
        select: {
          tag: { select: { nameVi: true, nameEn: true } },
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
      publishedAt: formatDate(
        row.publishedAt ?? row.scheduledAt ?? row.createdAt,
        locale
      ),
      readTime: row.readTime,
      excerpt: tr?.excerpt || "",
      contentHtml: sanitizeRichHtml(tr?.content || ""),
      thumbnailUrl: row.thumbnailUrl,
      authorName: row.author?.fullName ?? null,
      tags: row.tags.map((t) =>
        locale === "en" ? t.tag.nameEn : t.tag.nameVi
      ),
      seoTitle: tr?.seoTitle,
      seoDescription: tr?.seoDescription,
      ogImageUrl: tr?.ogImageUrl,
    };
  });
}

export async function getPublishedNewsBySlug(
  locale: Locale,
  slug: string
): Promise<{ article: PublicNewsItem; related: PublicNewsItem[] } | null> {
  const row = await prisma.post.findFirst({
    where: { ...publishedPostWhere(), slug },
    select: {
      id: true,
      slug: true,
      categoryId: true,
      thumbnailUrl: true,
      readTime: true,
      publishedAt: true,
      scheduledAt: true,
      createdAt: true,
      category: { select: { slug: true, nameVi: true, nameEn: true } },
      author: { select: { fullName: true } },
      translations: {
        select: {
          locale: true,
          title: true,
          excerpt: true,
          content: true,
          seoTitle: true,
          seoDescription: true,
          ogImageUrl: true,
        },
      },
      tags: {
        select: {
          tag: { select: { nameVi: true, nameEn: true } },
        },
      },
    },
  });

  if (!row) return null;

  const tr =
    row.translations.find((t) => t.locale === locale) ??
    row.translations.find((t) => t.locale === "vi") ??
    row.translations[0];

  const article: PublicNewsItem = {
    slug: row.slug,
    title: tr?.title || row.slug,
    categorySlug: row.category.slug,
    categoryName: locale === "en" ? row.category.nameEn : row.category.nameVi,
    publishedAt: formatDate(
      row.publishedAt ?? row.scheduledAt ?? row.createdAt,
      locale
    ),
    readTime: row.readTime,
    excerpt: tr?.excerpt || "",
    contentHtml: sanitizeRichHtml(tr?.content || ""),
    thumbnailUrl: row.thumbnailUrl,
    authorName: row.author?.fullName ?? null,
    tags: row.tags.map((t) => (locale === "en" ? t.tag.nameEn : t.tag.nameVi)),
    seoTitle: tr?.seoTitle,
    seoDescription: tr?.seoDescription,
    ogImageUrl: tr?.ogImageUrl,
  };

  const relatedRows = await prisma.post.findMany({
    where: {
      ...publishedPostWhere(),
      id: { not: row.id },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 2,
    select: {
      slug: true,
      thumbnailUrl: true,
      readTime: true,
      publishedAt: true,
      scheduledAt: true,
      createdAt: true,
      category: { select: { slug: true, nameVi: true, nameEn: true } },
      translations: {
        select: { locale: true, title: true, excerpt: true },
      },
    },
  });

  const related: PublicNewsItem[] = relatedRows.map((r) => {
    const rtr =
      r.translations.find((t) => t.locale === locale) ??
      r.translations.find((t) => t.locale === "vi") ??
      r.translations[0];
    return {
      slug: r.slug,
      title: rtr?.title || r.slug,
      categorySlug: r.category.slug,
      categoryName: locale === "en" ? r.category.nameEn : r.category.nameVi,
      publishedAt: formatDate(
        r.publishedAt ?? r.scheduledAt ?? r.createdAt,
        locale
      ),
      readTime: r.readTime,
      excerpt: rtr?.excerpt || "",
      contentHtml: "",
      thumbnailUrl: r.thumbnailUrl,
      authorName: null,
      tags: [],
    };
  });

  return { article, related };
}

export async function getPublishedNewsSlugs(): Promise<string[]> {
  const rows = await prisma.post.findMany({
    where: publishedPostWhere(),
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}
