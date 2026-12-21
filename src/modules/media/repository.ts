import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MEDIA_BUCKET,
  getSupabaseAdmin,
} from "@/lib/supabase-admin";

export interface ListMediaParams {
  page?: number;
  pageSize?: number;
  search?: string;
  mimeType?: string;
  folderId?: string;
}

export async function listMediaFiles(params: ListMediaParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(60, Math.max(6, params.pageSize ?? 24));
  const search = params.search?.trim() || "";

  const where: Prisma.MediaWhereInput = {
    deletedAt: null,
  };

  if (params.mimeType) {
    where.mimeType = params.mimeType;
  }

  if (params.folderId) {
    where.folderId = params.folderId;
  }

  if (search) {
    where.OR = [
      { originalName: { contains: search, mode: "insensitive" } },
      { fileName: { contains: search, mode: "insensitive" } },
      { altText: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.media.count({ where }),
    prisma.media.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        fileName: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        storageBucket: true,
        storagePath: true,
        publicUrl: true,
        altText: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    items: items.map((i) => ({
      ...i,
      createdAt: i.createdAt.toISOString(),
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

function sanitizeFileName(name: string): string {
  const dotIdx = name.lastIndexOf(".");
  const base = (dotIdx > 0 ? name.slice(0, dotIdx) : name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 60);
  const ext = dotIdx > 0 ? name.slice(dotIdx).toLowerCase() : "";
  return `${base || "image"}${ext}`;
}

export class MediaValidationError extends Error {}
export class MediaInUseError extends Error {}

export async function uploadMediaFile({
  file,
  altText,
  folderId,
  userId,
  ipAddress,
}: {
  file: File;
  altText?: string | null;
  folderId?: string | null;
  userId: string;
  ipAddress: string | null;
}) {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new MediaValidationError(
      `Định dạng "${file.type || "unknown"}" không được hỗ trợ. Chỉ chấp nhận JPG, PNG, WebP hoặc AVIF.`
    );
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new MediaValidationError(
      `Dung lượng tệp "${file.name}" vượt quá giới hạn 5MB.`
    );
  }

  const supabase = getSupabaseAdmin();
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const safeName = sanitizeFileName(file.name);
  const uniqueFileName = `${randomUUID().slice(0, 8)}-${safeName}`;
  const storagePath = `projects/${year}/${month}/${uniqueFileName}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Upload lên Supabase Storage thất bại: ${uploadError.message}`
    );
  }

  const { data: urlData } = supabase.storage
    .from(MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = urlData.publicUrl;

  try {
    const record = await prisma.$transaction(async (tx) => {
      const created = await tx.media.create({
        data: {
          folderId: folderId || null,
          fileName: uniqueFileName,
          originalName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          storageBucket: MEDIA_BUCKET,
          storagePath,
          publicUrl,
          altText: altText?.trim() || null,
          uploadedById: userId,
        },
        select: {
          id: true,
          fileName: true,
          originalName: true,
          mimeType: true,
          sizeBytes: true,
          storageBucket: true,
          storagePath: true,
          publicUrl: true,
          altText: true,
          createdAt: true,
        },
      });

      await tx.activityLog.create({
        data: {
          userId,
          action: "UPLOAD",
          module: "media",
          recordId: created.id,
          metadata: {
            originalName: file.name,
            storageBucket: MEDIA_BUCKET,
            storagePath,
          },
          ipAddress,
        },
      });

      return created;
    });

    return {
      ...record,
      createdAt: record.createdAt.toISOString(),
    };
  } catch (dbError) {
    // Rollback storage object so we never leave orphan files without DB metadata
    await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
    throw dbError;
  }
}

export async function deleteMediaFile(
  id: string,
  userId: string,
  ipAddress: string | null
) {
  const media = await prisma.media.findFirst({
    where: { id, deletedAt: null },
    select: { id: true, storageBucket: true, storagePath: true, publicUrl: true },
  });

  if (!media) {
    throw new Error("Không tìm thấy tệp media.");
  }

  const [inProjectImages, inProjectThumbnails] = await Promise.all([
    prisma.projectImage.count({ where: { mediaId: id } }),
    prisma.project.count({
      where: { deletedAt: null, thumbnailUrl: media.publicUrl },
    }),
  ]);

  if (inProjectImages > 0 || inProjectThumbnails > 0) {
    throw new MediaInUseError(
      "Ảnh đang được sử dụng trong dự án, không thể xóa."
    );
  }

  const supabase = getSupabaseAdmin();
  const { error: removeError } = await supabase.storage
    .from(media.storageBucket)
    .remove([media.storagePath]);

  if (removeError) {
    throw new Error(
      `Không thể xóa tệp trên Supabase Storage: ${removeError.message}`
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.media.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await tx.activityLog.create({
      data: {
        userId,
        action: "DELETE",
        module: "media",
        recordId: id,
        metadata: { storagePath: media.storagePath },
        ipAddress,
      },
    });
  });
}
