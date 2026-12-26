import { z } from "zod";

export const serviceImageInputSchema = z.object({
  mediaId: z.string().trim().optional().nullable(),
  url: z.string().trim().min(1, "URL ảnh không được để trống"),
  altText: z.string().trim().max(255).optional().nullable(),
  captionVi: z.string().trim().max(255).optional().nullable(),
  captionEn: z.string().trim().max(255).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
});

export const serviceFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug phải có ít nhất 2 ký tự")
    .max(160)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang (-)"
    ),
  code: z
    .string()
    .trim()
    .min(1, "Mã dịch vụ là bắt buộc")
    .max(20, "Mã dịch vụ tối đa 20 ký tự")
    .regex(
      /^[A-Z0-9]+$/,
      "Mã dịch vụ chỉ gồm chữ hoa, số (VD: DV01)"
    ),
  categoryId: z.string().trim().min(1, "Vui lòng chọn danh mục"),
  timelineVi: z.string().trim().max(200).optional().nullable(),
  timelineEn: z.string().trim().max(200).optional().nullable(),
  featured: z.boolean().default(false),
  publishStatus: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]),
  thumbnailUrl: z.string().trim().max(500).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),

  // Vietnamese translation (required)
  titleVi: z.string().trim().min(2, "Tên dịch vụ (VI) là bắt buộc").max(220),
  shortDescriptionVi: z
    .string()
    .trim()
    .min(10, "Mô tả ngắn tiếng Việt tối thiểu 10 ký tự")
    .max(600),
  fullDescriptionVi: z
    .string()
    .trim()
    .min(10, "Nội dung chi tiết tiếng Việt tối thiểu 10 ký tự"),
  deliverablesVi: z.array(z.string().trim().min(1)).default([]),
  seoTitleVi: z.string().trim().max(160).optional().nullable(),
  seoDescriptionVi: z.string().trim().max(320).optional().nullable(),
  ogImageUrlVi: z.string().trim().max(500).optional().nullable(),

  // English translation (optional)
  titleEn: z.string().trim().max(220).optional().nullable(),
  shortDescriptionEn: z
    .string()
    .trim()
    .max(600)
    .optional()
    .nullable(),
  fullDescriptionEn: z.string().trim().optional().nullable(),
  deliverablesEn: z.array(z.string().trim().min(1)).default([]),
  seoTitleEn: z.string().trim().max(160).optional().nullable(),
  seoDescriptionEn: z.string().trim().max(320).optional().nullable(),
  ogImageUrlEn: z.string().trim().max(500).optional().nullable(),

  // Gallery
  images: z.array(serviceImageInputSchema).default([]),
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export const bulkServiceActionSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, "Chọn ít nhất 1 dịch vụ"),
  action: z.enum(["PUBLISH", "DRAFT", "ARCHIVE", "DELETE"]),
});

export function slugifyServiceCode(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 20);
}
