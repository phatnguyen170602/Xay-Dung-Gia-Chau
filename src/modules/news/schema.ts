import { z } from "zod";

export const postFormSchema = z
  .object({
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
    authorId: z.string().trim().optional().nullable(),
    status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]),
    scheduledAt: z.string().trim().optional().nullable(),
    thumbnailUrl: z.string().trim().max(500).optional().nullable(),
    readTime: z.number().int().min(1).max(120).default(4),
    tags: z.array(z.string().trim().min(1).max(60)).default([]),

    // Vietnamese (required)
    titleVi: z.string().trim().min(2, "Tiêu đề (VI) là bắt buộc").max(220),
    excerptVi: z
      .string()
      .trim()
      .min(10, "Mô tả ngắn (VI) tối thiểu 10 ký tự")
      .max(600),
    contentVi: z
      .string()
      .trim()
      .min(20, "Nội dung bài viết (VI) tối thiểu 20 ký tự"),
    seoTitleVi: z.string().trim().max(160).optional().nullable(),
    seoDescriptionVi: z.string().trim().max(320).optional().nullable(),
    ogImageUrlVi: z.string().trim().max(500).optional().nullable(),

    // English (optional)
    titleEn: z.string().trim().max(220).optional().nullable(),
    excerptEn: z.string().trim().max(600).optional().nullable(),
    contentEn: z.string().trim().optional().nullable(),
    seoTitleEn: z.string().trim().max(160).optional().nullable(),
    seoDescriptionEn: z.string().trim().max(320).optional().nullable(),
    ogImageUrlEn: z.string().trim().max(500).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "SCHEDULED") {
      if (!data.scheduledAt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["scheduledAt"],
          message: "Vui lòng chọn thời gian hẹn giờ xuất bản",
        });
      } else {
        const dt = new Date(data.scheduledAt);
        if (Number.isNaN(dt.getTime())) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["scheduledAt"],
            message: "Thời gian hẹn giờ không hợp lệ",
          });
        }
      }
    }
  });

export type PostFormValues = z.infer<typeof postFormSchema>;
