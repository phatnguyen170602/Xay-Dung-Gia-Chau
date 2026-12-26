import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ServiceFormValues } from "./schema";

export interface ListAdminServicesParams {
  page?: number;
  pageSize?: number;
  search?: string;
  publishStatus?: string;
  categoryId?: string;
  sortBy?: "createdAt" | "updatedAt" | "sortOrder" | "title";
  sortDir?: "asc" | "desc";
}

export async function getServiceCategories() {
  return prisma.serviceCategory.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      nameVi: true,
      nameEn: true,
    },
  });
}

export async function listAdminServices(params: ListAdminServicesParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 10));
  const search = params.search?.trim() || "";
  const sortDir = params.sortDir === "asc" ? "asc" : "desc";

  const where: Prisma.ServiceWhereInput = {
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

  if (params.categoryId) {
    where.categoryId = params.categoryId;
  }

  if (search) {
    where.OR = [
      { slug: { contains: search, mode: "insensitive" } },
      { code: { contains: search, mode: "insensitive" } },
      {
        translations: {
          some: {
            title: { contains: search, mode: "insensitive" },
          },
        },
      },
    ];
  }

  const orderBy: Prisma.ServiceOrderByWithRelationInput =
    params.sortBy === "updatedAt"
      ? { updatedAt: sortDir }
      : params.sortBy === "sortOrder"
      ? { sortOrder: sortDir }
      : { createdAt: sortDir };

  const [total, rows] = await Promise.all([
    prisma.service.count({ where }),
    prisma.service.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        code: true,
        featured: true,
        publishStatus: true,
        thumbnailUrl: true,
        sortOrder: true,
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

  const serviceIds = rows.map((r) => r.id);
  const latestLogs =
    serviceIds.length > 0
      ? await prisma.activityLog.findMany({
          where: { module: "services", recordId: { in: serviceIds } },
          orderBy: { createdAt: "desc" },
          select: {
            recordId: true,
            user: { select: { fullName: true, username: true } },
          },
        })
      : [];

  const updaterByServiceId = new Map<string, string>();
  for (const log of latestLogs) {
    if (log.recordId && !updaterByServiceId.has(log.recordId)) {
      updaterByServiceId.set(
        log.recordId,
        log.user?.fullName || log.user?.username || "System"
      );
    }
  }

  const items = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.translations[0]?.title || row.slug,
    categoryName: row.category.nameVi,
    categoryId: row.category.id,
    featured: row.featured,
    publishStatus: row.publishStatus,
    sortOrder: row.sortOrder,
    thumbnailUrl: row.thumbnailUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    updatedBy: updaterByServiceId.get(row.id) ?? "—",
  }));

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminServiceById(id: string) {
  const service = await prisma.service.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: { select: { id: true, slug: true, nameVi: true, nameEn: true } },
      translations: true,
    },
  });
  return service;
}

function parseOptionalDate(raw?: string | null): Date | null {
  if (!raw || !raw.trim()) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function createService(
  input: ServiceFormValues,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existingSlug = await tx.service.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });
    if (existingSlug) {
      throw new DuplicateSlugError(input.slug);
    }

    const existingCode = await tx.service.findUnique({
      where: { code: input.code },
      select: { id: true },
    });
    if (existingCode) {
      throw new DuplicateCodeError(input.code);
    }

    const category = await tx.serviceCategory.findUnique({
      where: { id: input.categoryId },
      select: { id: true },
    });
    if (!category) {
      throw new Error("Danh mục dịch vụ không tồn tại.");
    }

    const translationsToCreate: Prisma.ServiceTranslationCreateWithoutServiceInput[] =
      [
        {
          locale: "vi",
          title: input.titleVi,
          shortDescription: input.shortDescriptionVi ?? "",
          fullDescription: input.fullDescriptionVi ?? "",
          deliverables: input.deliverablesVi ?? [],
          seoTitle: input.seoTitleVi ?? undefined,
          seoDescription: input.seoDescriptionVi ?? undefined,
          ogImageUrl: input.ogImageUrlVi ?? undefined,
        },
      ];

    if (input.titleEn?.trim() && input.fullDescriptionEn?.trim()) {
      translationsToCreate.push({
        locale: "en",
        title: input.titleEn.trim(),
        shortDescription: input.shortDescriptionEn ?? "",
        fullDescription: input.fullDescriptionEn.trim(),
        deliverables: input.deliverablesEn ?? [],
        seoTitle: input.seoTitleEn ?? undefined,
        seoDescription: input.seoDescriptionEn ?? undefined,
        ogImageUrl: input.ogImageUrlEn ?? undefined,
      });
    }

    const created = await tx.service.create({
      data: {
        slug: input.slug,
        code: input.code,
        categoryId: input.categoryId,
        timelineVi: input.timelineVi ?? undefined,
        timelineEn: input.timelineEn ?? undefined,
        featured: input.featured,
        publishStatus: input.publishStatus,
        thumbnailUrl: input.thumbnailUrl ?? undefined,
        sortOrder: input.sortOrder,
        translations: { create: translationsToCreate },
      },
      select: { id: true, slug: true, code: true, publishStatus: true },
    });

    await tx.activityLog.create({
      data: {
        userId,
        action: "CREATE",
        module: "services",
        recordId: created.id,
        metadata: { slug: created.slug, code: created.code, publishStatus: created.publishStatus },
        ipAddress,
      },
    });

    return created;
  });
}

export class DuplicateSlugError extends Error {
  constructor(slug: string) {
    super(`Slug "${slug}" đã tồn tại. Vui lòng chọn slug khác.`);
  }
}

export class DuplicateCodeError extends Error {
  constructor(code: string) {
    super(`Mã dịch vụ "${code}" đã tồn tại. Vui lòng chọn mã khác.`);
  }
}

export class NotFoundError extends Error {
  constructor(message = "Không tìm thấy dịch vụ.") {
    super(message);
  }
}


export async function updateService(
  id: string,
  input: ServiceFormValues,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.service.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, publishStatus: true },
    });
    if (!existing) {
      throw new NotFoundError();
    }

    const conflictingSlug = await tx.service.findFirst({
      where: { slug: input.slug, id: { not: id } },
      select: { id: true },
    });
    if (conflictingSlug) {
      throw new DuplicateSlugError(input.slug);
    }

    const conflictingCode = await tx.service.findFirst({
      where: { code: input.code, id: { not: id } },
      select: { id: true },
    });
    if (conflictingCode) {
      throw new DuplicateCodeError(input.code);
    }

    const updated = await tx.service.update({
      where: { id },
      data: {
        slug: input.slug,
        code: input.code,
        categoryId: input.categoryId,
        timelineVi: input.timelineVi ?? undefined,
        timelineEn: input.timelineEn ?? undefined,
        featured: input.featured,
        publishStatus: input.publishStatus,
        thumbnailUrl: input.thumbnailUrl ?? undefined,
        sortOrder: input.sortOrder,
      },
      select: { id: true, slug: true, code: true, publishStatus: true },
    });

    await tx.serviceTranslation.upsert({
      where: { serviceId_locale: { serviceId: id, locale: "vi" } },
      update: {
        title: input.titleVi,
        shortDescription: input.shortDescriptionVi ?? "",
        fullDescription: input.fullDescriptionVi ?? "",
        deliverables: input.deliverablesVi ?? [],
        seoTitle: input.seoTitleVi ?? undefined,
        seoDescription: input.seoDescriptionVi ?? undefined,
        ogImageUrl: input.ogImageUrlVi ?? undefined,
      },
      create: {
        serviceId: id,
        locale: "vi",
        title: input.titleVi,
        shortDescription: input.shortDescriptionVi ?? "",
        fullDescription: input.fullDescriptionVi ?? "",
        deliverables: input.deliverablesVi ?? [],
        seoTitle: input.seoTitleVi ?? undefined,
        seoDescription: input.seoDescriptionVi ?? undefined,
        ogImageUrl: input.ogImageUrlVi ?? undefined,
      },
    });

    if (input.titleEn?.trim() && input.fullDescriptionEn?.trim()) {
      await tx.serviceTranslation.upsert({
        where: { serviceId_locale: { serviceId: id, locale: "en" } },
        update: {
          title: input.titleEn.trim(),
          shortDescription: input.shortDescriptionEn ?? "",
          fullDescription: input.fullDescriptionEn.trim(),
          deliverables: input.deliverablesEn ?? [],
          seoTitle: input.seoTitleEn ?? undefined,
          seoDescription: input.seoDescriptionEn ?? undefined,
          ogImageUrl: input.ogImageUrlEn ?? undefined,
        },
        create: {
          serviceId: id,
          locale: "en",
          title: input.titleEn.trim(),
          shortDescription: input.shortDescriptionEn ?? "",
          fullDescription: input.fullDescriptionEn.trim(),
          deliverables: input.deliverablesEn ?? [],
          seoTitle: input.seoTitleEn ?? undefined,
          seoDescription: input.seoDescriptionEn ?? undefined,
          ogImageUrl: input.ogImageUrlEn ?? undefined,
        },
      });
    } else {
      await tx.serviceTranslation.deleteMany({
        where: { serviceId: id, locale: "en" },
      });
    }

    await tx.activityLog.create({
      data: {
        userId,
        action: "UPDATE",
        module: "services",
        recordId: updated.id,
        metadata: { slug: updated.slug, code: updated.code, publishStatus: updated.publishStatus },
        ipAddress,
      },
    });

    return updated;
  });
}

export async function softDeleteService(
  id: string,
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.service.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, slug: true, code: true },
    });
    if (!existing) {
      throw new NotFoundError();
    }

    await tx.service.update({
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
        module: "services",
        recordId: id,
        metadata: { slug: existing.slug, code: existing.code },
        ipAddress,
      },
    });

    return existing;
  });
}

export async function bulkUpdateServices(
  ids: string[],
  action: "PUBLISH" | "DRAFT" | "ARCHIVE" | "DELETE",
  userId: string,
  ipAddress: string | null
) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    if (action === "DELETE") {
      await tx.service.updateMany({
        where: { id: { in: ids }, deletedAt: null },
        data: { deletedAt: now, publishStatus: "ARCHIVED" },
      });
    } else {
      const statusMap = {
        PUBLISH: "PUBLISHED",
        DRAFT: "DRAFT",
        ARCHIVE: "ARCHIVED",
      } as const;
      await tx.service.updateMany({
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
        module: "services",
        metadata: { count: ids.length, ids },
        ipAddress,
      },
    });
  });
}
