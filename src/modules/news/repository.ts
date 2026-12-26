import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { slugifyText } from "@/modules/projects/schema";
import { sanitizeRichHtml } from "./sanitize";
import type { PostFormValues } from "./schema";

export interface ListAdminPostsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  categoryId?: string;
  sortBy?: "createdAt" | "updatedAt" | "publishedAt";
  sortDir?: "asc" | "desc";
}

export async function getNewsFormOptions() {
  const [categories, tags, authors] = await Promise.all([
    prisma.postCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, nameVi: true, nameEn: true },
    }),
    prisma.postTag.findMany({
      orderBy: { nameVi: "asc" },
      select: { id: true, slug: true, nameVi: true, nameEn: true },
    }),
    prisma.user.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: { fullName: "asc" },
      select: { id: true, username: true, fullName: true },
    }),
  ]);

  return { categories, tags, authors };
}

export async function listAdminPosts(params: ListAdminPostsParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 10));
  const search = params.search?.trim() || "";
  const sortDir = params.sortDir === "asc" ? "asc" : "desc";

  const where: Prisma.PostWhereInput = {
    deletedAt: null,
  };

  if (
    params.status &&
    ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"].includes(params.status)
  ) {
    where.status = params.status as
      | "DRAFT"
      | "PUBLISHED"
      | "SCHEDULED"
      | "ARCHIVED";
  }

  if (params.categoryId) {
    where.categoryId = params.categoryId;
  }

  if (search) {
    where.OR = [
      { slug: { contains: search, mode: "insensitive" } },
      {
        translations: {
          some: { title: { contains: search, mode: "insensitive" } },
        },
      },
    ];
  }

  const orderBy: Prisma.PostOrderByWithRelationInput =
    params.sortBy === "updatedAt"
      ? { updatedAt: sortDir }
      : params.sortBy === "publishedAt"
      ? { publishedAt: sortDir }
      : { createdAt: sortDir };

  const [total, rows] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        status: true,
        thumbnailUrl: true,
        readTime: true,
        publishedAt: true,
        scheduledAt: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { id: true, nameVi: true } },
        author: { select: { id: true, fullName: true, username: true } },
        translations: {
          where: { locale: "vi" },
          select: { title: true },
          take: 1,
        },
      },
    }),
  ]);

  return {
    items: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.translations[0]?.title || r.slug,
      categoryName: r.category.nameVi,
      authorName: r.author?.fullName || r.author?.username || "—",
      status: r.status,
      thumbnailUrl: r.thumbnailUrl,
      readTime: r.readTime,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      scheduledAt: r.scheduledAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminPostById(id: string) {
  return prisma.post.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: { select: { id: true, slug: true, nameVi: true, nameEn: true } },
      author: { select: { id: true, username: true, fullName: true } },
      translations: true,
      tags: { include: { tag: true } },
    },
  });
}

export class DuplicatePostSlugError extends Error {
  constructor(slug: string) {
    super(`Slug "${slug}" đã tồn tại. Vui lòng chọn slug khác.`);
  }
}

export class PostNotFoundError extends Error {
  constructor() {
    super("Không tìm thấy bài viết.");
  }
}

async function resolveTagIds(
  tx: Prisma.TransactionClient,
  rawTags: string[]
): Promise<string[]> {
  const tagIds: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawTags) {
    const label = raw.trim();
    if (!label) continue;
    const slug = slugifyText(label);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);

    const tag = await tx.postTag.upsert({
      where: { slug },
      update: {},
      create: { slug, nameVi: label, nameEn: label },
      select: { id: true },
    });
    tagIds.push(tag.id);
  }

  return tagIds;
}

export async function createPost(
  input: PostFormValues,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.post.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });
    if (existing) throw new DuplicatePostSlugError(input.slug);

    const scheduledAt =
      input.status === "SCHEDULED" && input.scheduledAt
        ? new Date(input.scheduledAt)
        : null;
    const publishedAt =
      input.status === "PUBLISHED"
        ? new Date()
        : input.status === "SCHEDULED"
        ? scheduledAt
        : null;

    const translations: Prisma.PostTranslationCreateWithoutPostInput[] = [
      {
        locale: "vi",
        title: input.titleVi,
        excerpt: input.excerptVi,
        content: sanitizeRichHtml(input.contentVi),
        seoTitle: input.seoTitleVi || null,
        seoDescription: input.seoDescriptionVi || null,
        ogImageUrl: input.ogImageUrlVi || null,
      },
    ];

    if (input.titleEn?.trim() && input.contentEn?.trim()) {
      translations.push({
        locale: "en",
        title: input.titleEn.trim(),
        excerpt: input.excerptEn?.trim() || input.titleEn.trim(),
        content: sanitizeRichHtml(input.contentEn),
        seoTitle: input.seoTitleEn || null,
        seoDescription: input.seoDescriptionEn || null,
        ogImageUrl: input.ogImageUrlEn || null,
      });
    }

    const tagIds = await resolveTagIds(tx, input.tags);

    const created = await tx.post.create({
      data: {
        slug: input.slug,
        categoryId: input.categoryId,
        authorId: input.authorId || userId,
        status: input.status,
        thumbnailUrl: input.thumbnailUrl || null,
        readTime: input.readTime,
        publishedAt,
        scheduledAt,
        translations: { create: translations },
        tags:
          tagIds.length > 0
            ? { create: tagIds.map((tagId) => ({ tagId })) }
            : undefined,
      },
      select: { id: true, slug: true, status: true },
    });

    await tx.activityLog.create({
      data: {
        userId,
        action: "CREATE",
        module: "news",
        recordId: created.id,
        metadata: { slug: created.slug, status: created.status },
        ipAddress,
      },
    });

    return created;
  });
}

export async function updatePost(
  id: string,
  input: PostFormValues,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.post.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, publishedAt: true },
    });
    if (!existing) throw new PostNotFoundError();

    const conflict = await tx.post.findFirst({
      where: { slug: input.slug, id: { not: id } },
      select: { id: true },
    });
    if (conflict) throw new DuplicatePostSlugError(input.slug);

    const scheduledAt =
      input.status === "SCHEDULED" && input.scheduledAt
        ? new Date(input.scheduledAt)
        : null;
    const publishedAt =
      input.status === "PUBLISHED"
        ? existing.publishedAt ?? new Date()
        : input.status === "SCHEDULED"
        ? scheduledAt
        : existing.publishedAt;

    const updated = await tx.post.update({
      where: { id },
      data: {
        slug: input.slug,
        categoryId: input.categoryId,
        authorId: input.authorId || userId,
        status: input.status,
        thumbnailUrl: input.thumbnailUrl || null,
        readTime: input.readTime,
        publishedAt,
        scheduledAt,
      },
      select: { id: true, slug: true, status: true },
    });

    await tx.postTranslation.upsert({
      where: { postId_locale: { postId: id, locale: "vi" } },
      update: {
        title: input.titleVi,
        excerpt: input.excerptVi,
        content: sanitizeRichHtml(input.contentVi),
        seoTitle: input.seoTitleVi || null,
        seoDescription: input.seoDescriptionVi || null,
        ogImageUrl: input.ogImageUrlVi || null,
      },
      create: {
        postId: id,
        locale: "vi",
        title: input.titleVi,
        excerpt: input.excerptVi,
        content: sanitizeRichHtml(input.contentVi),
        seoTitle: input.seoTitleVi || null,
        seoDescription: input.seoDescriptionVi || null,
        ogImageUrl: input.ogImageUrlVi || null,
      },
    });

    if (input.titleEn?.trim() && input.contentEn?.trim()) {
      await tx.postTranslation.upsert({
        where: { postId_locale: { postId: id, locale: "en" } },
        update: {
          title: input.titleEn.trim(),
          excerpt: input.excerptEn?.trim() || input.titleEn.trim(),
          content: sanitizeRichHtml(input.contentEn),
          seoTitle: input.seoTitleEn || null,
          seoDescription: input.seoDescriptionEn || null,
          ogImageUrl: input.ogImageUrlEn || null,
        },
        create: {
          postId: id,
          locale: "en",
          title: input.titleEn.trim(),
          excerpt: input.excerptEn?.trim() || input.titleEn.trim(),
          content: sanitizeRichHtml(input.contentEn),
          seoTitle: input.seoTitleEn || null,
          seoDescription: input.seoDescriptionEn || null,
          ogImageUrl: input.ogImageUrlEn || null,
        },
      });
    } else {
      await tx.postTranslation.deleteMany({
        where: { postId: id, locale: "en" },
      });
    }

    await tx.postTagRelation.deleteMany({ where: { postId: id } });
    const tagIds = await resolveTagIds(tx, input.tags);
    if (tagIds.length > 0) {
      await tx.postTagRelation.createMany({
        data: tagIds.map((tagId) => ({ postId: id, tagId })),
      });
    }

    await tx.activityLog.create({
      data: {
        userId,
        action: "UPDATE",
        module: "news",
        recordId: id,
        metadata: { slug: updated.slug, status: updated.status },
        ipAddress,
      },
    });

    return updated;
  });
}

export async function softDeletePost(
  id: string,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.post.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, slug: true },
    });
    if (!existing) throw new PostNotFoundError();

    await tx.post.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });

    await tx.activityLog.create({
      data: {
        userId,
        action: "SOFT_DELETE",
        module: "news",
        recordId: id,
        metadata: { slug: existing.slug },
        ipAddress,
      },
    });

    return existing;
  });
}
