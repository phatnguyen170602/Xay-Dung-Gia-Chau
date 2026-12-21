import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ProjectFormValues } from "./schema";

export interface ListAdminProjectsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  publishStatus?: string;
  projectStatus?: string;
  categoryId?: string;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortDir?: "asc" | "desc";
}

export async function getProjectCategories() {
  return prisma.projectCategory.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      nameVi: true,
      nameEn: true,
    },
  });
}

export async function listAdminProjects(params: ListAdminProjectsParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 10));
  const search = params.search?.trim() || "";
  const sortDir = params.sortDir === "asc" ? "asc" : "desc";

  const where: Prisma.ProjectWhereInput = {
    deletedAt: null,
  };

  if (
    params.publishStatus &&
    ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"].includes(
      params.publishStatus
    )
  ) {
    where.publishStatus = params.publishStatus as
      | "DRAFT"
      | "PUBLISHED"
      | "SCHEDULED"
      | "ARCHIVED";
  }

  if (
    params.projectStatus &&
    ["CONCEPT", "IN_PROGRESS", "COMPLETED"].includes(params.projectStatus)
  ) {
    where.projectStatus = params.projectStatus as
      | "CONCEPT"
      | "IN_PROGRESS"
      | "COMPLETED";
  }

  if (params.categoryId) {
    where.categoryId = params.categoryId;
  }

  if (search) {
    where.OR = [
      { slug: { contains: search, mode: "insensitive" } },
      { location: { contains: search, mode: "insensitive" } },
      {
        translations: {
          some: {
            title: { contains: search, mode: "insensitive" },
          },
        },
      },
    ];
  }

  const orderBy: Prisma.ProjectOrderByWithRelationInput =
    params.sortBy === "updatedAt"
      ? { updatedAt: sortDir }
      : { createdAt: sortDir };

  const [total, rows] = await Promise.all([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        location: true,
        featured: true,
        projectStatus: true,
        publishStatus: true,
        thumbnailUrl: true,
        createdAt: true,
        updatedAt: true,
        category: {
          select: { id: true, nameVi: true, slug: true },
        },
        translations: {
          where: { locale: "vi" },
          select: { title: true },
          take: 1,
        },
      },
    }),
  ]);

  // Fetch latest updater from activity_logs in a single batch query (avoid N+1)
  const projectIds = rows.map((r) => r.id);
  const latestLogs =
    projectIds.length > 0
      ? await prisma.activityLog.findMany({
          where: { module: "projects", recordId: { in: projectIds } },
          orderBy: { createdAt: "desc" },
          select: {
            recordId: true,
            user: { select: { fullName: true, username: true } },
          },
        })
      : [];

  const updaterByProjectId = new Map<string, string>();
  for (const log of latestLogs) {
    if (log.recordId && !updaterByProjectId.has(log.recordId)) {
      updaterByProjectId.set(
        log.recordId,
        log.user?.fullName || log.user?.username || "System"
      );
    }
  }

  const items = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.translations[0]?.title || row.slug,
    categoryName: row.category.nameVi,
    categoryId: row.category.id,
    location: row.location,
    featured: row.featured,
    projectStatus: row.projectStatus,
    publishStatus: row.publishStatus,
    thumbnailUrl: row.thumbnailUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    updatedBy: updaterByProjectId.get(row.id) ?? "—",
  }));

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminProjectById(id: string) {
  const project = await prisma.project.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: { select: { id: true, slug: true, nameVi: true, nameEn: true } },
      translations: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });
  return project;
}

function parseOptionalDate(raw?: string | null): Date | null {
  if (!raw || !raw.trim()) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export class DuplicateSlugError extends Error {
  constructor(slug: string) {
    super(`Slug "${slug}" đã tồn tại. Vui lòng chọn slug khác.`);
  }
}

export class NotFoundError extends Error {
  constructor(message = "Không tìm thấy dự án.") {
    super(message);
  }
}

export async function createProject(
  input: ProjectFormValues,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existingSlug = await tx.project.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });
    if (existingSlug) {
      throw new DuplicateSlugError(input.slug);
    }

    const category = await tx.projectCategory.findUnique({
      where: { id: input.categoryId },
      select: { id: true },
    });
    if (!category) {
      throw new Error("Danh mục dự án không tồn tại.");
    }

    const translationsToCreate: Prisma.ProjectTranslationCreateWithoutProjectInput[] =
      [
        {
          locale: "vi",
          title: input.titleVi,
          summary: input.summaryVi || null,
          description: input.descriptionVi,
          highlights: input.highlightsVi,
          seoTitle: input.seoTitleVi || null,
          seoDescription: input.seoDescriptionVi || null,
          ogImageUrl: input.ogImageUrlVi || null,
        },
      ];

    if (input.titleEn?.trim() && input.descriptionEn?.trim()) {
      translationsToCreate.push({
        locale: "en",
        title: input.titleEn.trim(),
        summary: input.summaryEn || null,
        description: input.descriptionEn.trim(),
        highlights: input.highlightsEn,
        seoTitle: input.seoTitleEn || null,
        seoDescription: input.seoDescriptionEn || null,
        ogImageUrl: input.ogImageUrlEn || null,
      });
    }

    const created = await tx.project.create({
      data: {
        slug: input.slug,
        categoryId: input.categoryId,
        location: input.location,
        investor: input.investor || null,
        constructionScale: input.constructionScale || null,
        startDate: parseOptionalDate(input.startDate),
        completionDate: parseOptionalDate(input.completionDate),
        featured: input.featured,
        projectStatus: input.projectStatus,
        publishStatus: input.publishStatus,
        thumbnailUrl: input.thumbnailUrl || null,
        publishedAt: input.publishStatus === "PUBLISHED" ? new Date() : null,
        translations: { create: translationsToCreate },
        images:
          input.images.length > 0
            ? {
                create: input.images.map((img, idx) => ({
                  mediaId: img.mediaId || null,
                  url: img.url,
                  altText: img.altText || null,
                  captionVi: img.captionVi || null,
                  captionEn: img.captionEn || null,
                  sortOrder: img.sortOrder ?? idx,
                })),
              }
            : undefined,
      },
      select: { id: true, slug: true, publishStatus: true },
    });

    await tx.activityLog.create({
      data: {
        userId,
        action: "CREATE",
        module: "projects",
        recordId: created.id,
        metadata: { slug: created.slug, publishStatus: created.publishStatus },
        ipAddress,
      },
    });

    return created;
  });
}

export async function updateProject(
  id: string,
  input: ProjectFormValues,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.project.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, publishedAt: true, publishStatus: true },
    });
    if (!existing) {
      throw new NotFoundError();
    }

    const conflicting = await tx.project.findFirst({
      where: { slug: input.slug, id: { not: id } },
      select: { id: true },
    });
    if (conflicting) {
      throw new DuplicateSlugError(input.slug);
    }

    const publishedAt =
      input.publishStatus === "PUBLISHED"
        ? existing.publishedAt ?? new Date()
        : existing.publishedAt;

    const updated = await tx.project.update({
      where: { id },
      data: {
        slug: input.slug,
        categoryId: input.categoryId,
        location: input.location,
        investor: input.investor || null,
        constructionScale: input.constructionScale || null,
        startDate: parseOptionalDate(input.startDate),
        completionDate: parseOptionalDate(input.completionDate),
        featured: input.featured,
        projectStatus: input.projectStatus,
        publishStatus: input.publishStatus,
        thumbnailUrl: input.thumbnailUrl || null,
        publishedAt,
      },
      select: { id: true, slug: true, publishStatus: true },
    });

    await tx.projectTranslation.upsert({
      where: { projectId_locale: { projectId: id, locale: "vi" } },
      update: {
        title: input.titleVi,
        summary: input.summaryVi || null,
        description: input.descriptionVi,
        highlights: input.highlightsVi,
        seoTitle: input.seoTitleVi || null,
        seoDescription: input.seoDescriptionVi || null,
        ogImageUrl: input.ogImageUrlVi || null,
      },
      create: {
        projectId: id,
        locale: "vi",
        title: input.titleVi,
        summary: input.summaryVi || null,
        description: input.descriptionVi,
        highlights: input.highlightsVi,
        seoTitle: input.seoTitleVi || null,
        seoDescription: input.seoDescriptionVi || null,
        ogImageUrl: input.ogImageUrlVi || null,
      },
    });

    if (input.titleEn?.trim() && input.descriptionEn?.trim()) {
      await tx.projectTranslation.upsert({
        where: { projectId_locale: { projectId: id, locale: "en" } },
        update: {
          title: input.titleEn.trim(),
          summary: input.summaryEn || null,
          description: input.descriptionEn.trim(),
          highlights: input.highlightsEn,
          seoTitle: input.seoTitleEn || null,
          seoDescription: input.seoDescriptionEn || null,
          ogImageUrl: input.ogImageUrlEn || null,
        },
        create: {
          projectId: id,
          locale: "en",
          title: input.titleEn.trim(),
          summary: input.summaryEn || null,
          description: input.descriptionEn.trim(),
          highlights: input.highlightsEn,
          seoTitle: input.seoTitleEn || null,
          seoDescription: input.seoDescriptionEn || null,
          ogImageUrl: input.ogImageUrlEn || null,
        },
      });
    } else {
      await tx.projectTranslation.deleteMany({
        where: { projectId: id, locale: "en" },
      });
    }

    // Replace gallery links cleanly (does not delete Media records)
    await tx.projectImage.deleteMany({ where: { projectId: id } });
    if (input.images.length > 0) {
      await tx.projectImage.createMany({
        data: input.images.map((img, idx) => ({
          projectId: id,
          mediaId: img.mediaId || null,
          url: img.url,
          altText: img.altText || null,
          captionVi: img.captionVi || null,
          captionEn: img.captionEn || null,
          sortOrder: img.sortOrder ?? idx,
        })),
      });
    }

    await tx.activityLog.create({
      data: {
        userId,
        action: "UPDATE",
        module: "projects",
        recordId: updated.id,
        metadata: { slug: updated.slug, publishStatus: updated.publishStatus },
        ipAddress,
      },
    });

    return updated;
  });
}

export async function softDeleteProject(
  id: string,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.project.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, slug: true },
    });
    if (!existing) {
      throw new NotFoundError();
    }

    await tx.project.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        publishStatus: "ARCHIVED",
      },
    });

    await tx.activityLog.create({
      data: {
        userId,
        action: "SOFT_DELETE",
        module: "projects",
        recordId: id,
        metadata: { slug: existing.slug },
        ipAddress,
      },
    });

    return existing;
  });
}

export async function bulkUpdateProjects(
  ids: string[],
  action: "PUBLISH" | "DRAFT" | "ARCHIVE" | "DELETE",
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    if (action === "DELETE") {
      await tx.project.updateMany({
        where: { id: { in: ids }, deletedAt: null },
        data: { deletedAt: now, publishStatus: "ARCHIVED" },
      });
    } else {
      const statusMap = {
        PUBLISH: "PUBLISHED",
        DRAFT: "DRAFT",
        ARCHIVE: "ARCHIVED",
      } as const;
      await tx.project.updateMany({
        where: { id: { in: ids }, deletedAt: null },
        data: {
          publishStatus: statusMap[action],
          ...(action === "PUBLISH" ? { publishedAt: now } : {}),
        },
      });
    }

    await tx.activityLog.create({
      data: {
        userId,
        action: `BULK_${action}`,
        module: "projects",
        metadata: { count: ids.length, ids },
        ipAddress,
      },
    });
  });
}
