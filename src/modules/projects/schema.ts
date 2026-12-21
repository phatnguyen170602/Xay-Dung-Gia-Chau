import { z } from "zod";

export const projectImageInputSchema = z.object({
  mediaId: z.string().trim().optional().nullable(),
  url: z.string().trim().min(1, "URL ảnh không được để trống"),
  altText: z.string().trim().max(255).optional().nullable(),
  captionVi: z.string().trim().max(255).optional().nullable(),
  captionEn: z.string().trim().max(255).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
});

export const projectFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug phải có ít nhất 2 ký tự")
    .max(160)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang (-)"
    ),
  categoryId: z.string().trim().min(1, "Vui lòng chọn danh mục"),
  location: z.string().trim().min(2, "Vui lòng nhập địa điểm").max(200),
  investor: z.string().trim().max(200).optional().nullable(),
  constructionScale: z.string().trim().max(200).optional().nullable(),
  startDate: z.string().trim().optional().nullable(),
  completionDate: z.string().trim().optional().nullable(),
  featured: z.boolean().default(false),
  projectStatus: z.enum(["CONCEPT", "IN_PROGRESS", "COMPLETED"]),
  publishStatus: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  thumbnailUrl: z.string().trim().max(500).optional().nullable(),

  // Vietnamese translation (required)
  titleVi: z.string().trim().min(2, "Tên dự án (VI) là bắt buộc").max(220),
  summaryVi: z.string().trim().max(600).optional().nullable(),
  descriptionVi: z
    .string()
    .trim()
    .min(10, "Nội dung tiếng Việt tối thiểu 10 ký tự"),
  highlightsVi: z.array(z.string().trim().min(1)).default([]),
  seoTitleVi: z.string().trim().max(160).optional().nullable(),
  seoDescriptionVi: z.string().trim().max(320).optional().nullable(),
  ogImageUrlVi: z.string().trim().max(500).optional().nullable(),

  // English translation (optional)
  titleEn: z.string().trim().max(220).optional().nullable(),
  summaryEn: z.string().trim().max(600).optional().nullable(),
  descriptionEn: z.string().trim().optional().nullable(),
  highlightsEn: z.array(z.string().trim().min(1)).default([]),
  seoTitleEn: z.string().trim().max(160).optional().nullable(),
  seoDescriptionEn: z.string().trim().max(320).optional().nullable(),
  ogImageUrlEn: z.string().trim().max(500).optional().nullable(),

  // Gallery
  images: z.array(projectImageInputSchema).default([]),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export const bulkProjectActionSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, "Chọn ít nhất 1 dự án"),
  action: z.enum(["PUBLISH", "DRAFT", "ARCHIVE", "DELETE"]),
});

export function slugifyText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}
