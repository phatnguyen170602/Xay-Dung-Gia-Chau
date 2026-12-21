"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Save,
  Sparkles,
  Plus,
  Trash2,
  AlertCircle,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  projectFormSchema,
  slugifyText,
  type ProjectFormValues,
} from "@/modules/projects/schema";
import {
  MediaPickerModal,
  type MediaAssetItem,
} from "@/components/admin/media/media-picker-modal";

interface CategoryOption {
  id: string;
  nameVi: string;
}

interface ProjectFormClientProps {
  mode: "create" | "edit";
  projectId?: string;
  categories: CategoryOption[];
  canPublish: boolean;
  initialValues?: Partial<ProjectFormValues>;
}

export function ProjectFormClient({
  mode,
  projectId,
  categories,
  canPublish,
  initialValues,
}: ProjectFormClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"vi" | "en" | "gallery" | "seo">(
    "vi"
  );
  const [serverError, setServerError] = useState("");
  const [highlightInputVi, setHighlightInputVi] = useState("");
  const [highlightInputEn, setHighlightInputEn] = useState("");
  const [pickerMode, setPickerMode] = useState<"thumbnail" | "gallery" | null>(
    null
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(projectFormSchema) as any,
    defaultValues: {
      slug: initialValues?.slug ?? "",
      categoryId: initialValues?.categoryId ?? categories[0]?.id ?? "",
      location: initialValues?.location ?? "",
      investor: initialValues?.investor ?? "",
      constructionScale: initialValues?.constructionScale ?? "",
      startDate: initialValues?.startDate ?? "",
      completionDate: initialValues?.completionDate ?? "",
      featured: initialValues?.featured ?? false,
      projectStatus: initialValues?.projectStatus ?? "CONCEPT",
      publishStatus: initialValues?.publishStatus ?? "DRAFT",
      thumbnailUrl: initialValues?.thumbnailUrl ?? "",
      titleVi: initialValues?.titleVi ?? "",
      summaryVi: initialValues?.summaryVi ?? "",
      descriptionVi: initialValues?.descriptionVi ?? "",
      highlightsVi: initialValues?.highlightsVi ?? [],
      seoTitleVi: initialValues?.seoTitleVi ?? "",
      seoDescriptionVi: initialValues?.seoDescriptionVi ?? "",
      ogImageUrlVi: initialValues?.ogImageUrlVi ?? "",
      titleEn: initialValues?.titleEn ?? "",
      summaryEn: initialValues?.summaryEn ?? "",
      descriptionEn: initialValues?.descriptionEn ?? "",
      highlightsEn: initialValues?.highlightsEn ?? [],
      seoTitleEn: initialValues?.seoTitleEn ?? "",
      seoDescriptionEn: initialValues?.seoDescriptionEn ?? "",
      ogImageUrlEn: initialValues?.ogImageUrlEn ?? "",
      images: initialValues?.images ?? [],
    },
  });

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
    move: moveImage,
  } = useFieldArray({ control, name: "images" });

  const titleVi = watch("titleVi");
  const thumbnailUrl = watch("thumbnailUrl");
  const highlightsVi = watch("highlightsVi");
  const highlightsEn = watch("highlightsEn");

  function handleMediaSelected(selected: MediaAssetItem[]) {
    if (pickerMode === "thumbnail" && selected[0]) {
      setValue("thumbnailUrl", selected[0].publicUrl, { shouldDirty: true });
    } else if (pickerMode === "gallery") {
      const startOrder = imageFields.length;
      selected.forEach((asset, idx) => {
        appendImage({
          mediaId: asset.id,
          url: asset.publicUrl,
          altText: asset.altText || asset.originalName,
          captionVi: "",
          captionEn: "",
          sortOrder: startOrder + idx,
        });
      });
    }
    setPickerMode(null);
  }

  function handleMoveGallery(from: number, to: number) {
    if (to < 0 || to >= imageFields.length) return;
    moveImage(from, to);
    setValue(`images.${from}.sortOrder`, to);
    setValue(`images.${to}.sortOrder`, from);
  }

  function handleGenerateSlug() {
    if (titleVi) {
      setValue("slug", slugifyText(titleVi), { shouldValidate: true });
    }
  }

  function addHighlight(locale: "vi" | "en") {
    if (locale === "vi" && highlightInputVi.trim()) {
      setValue("highlightsVi", [...highlightsVi, highlightInputVi.trim()]);
      setHighlightInputVi("");
    }
    if (locale === "en" && highlightInputEn.trim()) {
      setValue("highlightsEn", [...highlightsEn, highlightInputEn.trim()]);
      setHighlightInputEn("");
    }
  }

  async function onSubmit(values: ProjectFormValues) {
    setServerError("");
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/projects"
          : `/api/admin/projects/${projectId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || "Không thể lưu dự án.");
        return;
      }

      router.push("/admin/projects");
      router.refresh();
    } catch {
      setServerError("Lỗi kết nối máy chủ khi lưu dự án.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h2 className="font-sans text-lg font-semibold text-foreground">
              {mode === "create" ? "Tạo dự án mới" : "Chỉnh sửa dự án"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Hỗ trợ nội dung song ngữ VI/EN, thư viện ảnh và SEO metadata.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-xs font-semibold text-background hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{isSubmitting ? "Đang lưu..." : "Lưu dự án"}</span>
        </button>
      </div>

      {serverError && (
        <div className="flex items-center gap-2.5 rounded-md border border-red-500/40 bg-red-500/10 p-4 text-xs text-foreground">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <p>{serverError}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Main Content Tabs */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-md border border-border bg-card shadow-xs">
            <div className="flex flex-wrap border-b border-border px-4">
              {[
                { key: "vi", label: "Tiếng Việt (Bắt buộc)" },
                { key: "en", label: "Tiếng Anh (Tùy chọn)" },
                { key: "gallery", label: `Gallery (${imageFields.length})` },
                { key: "seo", label: "SEO Metadata" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() =>
                    setActiveTab(tab.key as "vi" | "en" | "gallery" | "seo")
                  }
                  className={`border-b-2 px-4 py-3 text-xs font-medium transition-colors ${
                    activeTab === tab.key
                      ? "border-accent text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === "vi" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Tên dự án (Tiếng Việt) *
                    </label>
                    <input
                      type="text"
                      {...register("titleVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                    {errors.titleVi && (
                      <p className="text-xs text-red-600">
                        {errors.titleVi.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Mô tả ngắn (VI)
                    </label>
                    <textarea
                      rows={2}
                      {...register("summaryVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Nội dung chi tiết (VI) *
                    </label>
                    <textarea
                      rows={6}
                      {...register("descriptionVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                    {errors.descriptionVi && (
                      <p className="text-xs text-red-600">
                        {errors.descriptionVi.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-foreground">
                      Điểm nhấn kỹ thuật (VI)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={highlightInputVi}
                        onChange={(e) => setHighlightInputVi(e.target.value)}
                        placeholder="Thêm điểm nhấn..."
                        className="flex-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => addHighlight("vi")}
                        className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface"
                      >
                        Thêm
                      </button>
                    </div>
                    <ul className="space-y-1">
                      {highlightsVi.map((h, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded bg-surface px-3 py-1.5 text-xs"
                        >
                          <span>{h}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setValue(
                                "highlightsVi",
                                highlightsVi.filter((_, idx) => idx !== i)
                              )
                            }
                            className="text-red-600 hover:underline"
                          >
                            Xóa
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === "en" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Project Title (English)
                    </label>
                    <input
                      type="text"
                      {...register("titleEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Short Summary (EN)
                    </label>
                    <textarea
                      rows={2}
                      {...register("summaryEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Detailed Description (EN)
                    </label>
                    <textarea
                      rows={6}
                      {...register("descriptionEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-foreground">
                      Technical Highlights (EN)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={highlightInputEn}
                        onChange={(e) => setHighlightInputEn(e.target.value)}
                        placeholder="Add highlight..."
                        className="flex-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => addHighlight("en")}
                        className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface"
                      >
                        Add
                      </button>
                    </div>
                    <ul className="space-y-1">
                      {highlightsEn.map((h, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded bg-surface px-3 py-1.5 text-xs"
                        >
                          <span>{h}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setValue(
                                "highlightsEn",
                                highlightsEn.filter((_, idx) => idx !== i)
                              )
                            }
                            className="text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === "gallery" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">
                      Chọn nhiều ảnh từ Supabase Storage hoặc thêm URL thủ công.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setPickerMode("gallery")}
                        className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs font-semibold text-background hover:bg-accent hover:text-accent-foreground"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        Chọn / Tải ảnh lên
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          appendImage({
                            url: "",
                            altText: "",
                            captionVi: "",
                            captionEn: "",
                            sortOrder: imageFields.length,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:border-accent"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Thêm URL
                      </button>
                    </div>
                  </div>

                  {imageFields.length === 0 ? (
                    <p className="rounded-md border border-dashed border-border py-8 text-center text-xs text-muted">
                      Chưa có ảnh nào trong gallery.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {imageFields.map((field, index) => {
                        const previewUrl = watch(`images.${index}.url`);
                        return (
                          <div
                            key={field.id}
                            className="grid gap-3 rounded-md border border-border bg-surface p-4 sm:grid-cols-12"
                          >
                            <div className="sm:col-span-3">
                              {previewUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={previewUrl}
                                  alt={`Preview ${index + 1}`}
                                  className="h-24 w-full rounded border border-border object-cover"
                                />
                              ) : (
                                <div className="flex h-24 w-full items-center justify-center rounded border border-border bg-card text-muted">
                                  <ImageIcon className="h-5 w-5" />
                                </div>
                              )}
                            </div>

                            <div className="grid gap-2.5 sm:col-span-9 sm:grid-cols-2">
                              <div className="flex items-center justify-between sm:col-span-2">
                                <span className="text-xs font-semibold text-foreground">
                                  Ảnh #{index + 1}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={index === 0}
                                    onClick={() =>
                                      handleMoveGallery(index, index - 1)
                                    }
                                    title="Đưa lên"
                                    className="rounded border border-border bg-card p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={index === imageFields.length - 1}
                                    onClick={() =>
                                      handleMoveGallery(index, index + 1)
                                    }
                                    title="Đưa xuống"
                                    className="rounded border border-border bg-card p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeImage(index)}
                                    className="inline-flex items-center gap-1 pl-2 text-xs text-red-600 hover:underline"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Xóa
                                  </button>
                                </div>
                              </div>
                              <input
                                type="text"
                                placeholder="Image URL *"
                                {...register(`images.${index}.url`)}
                                className="rounded border border-border bg-card px-3 py-1.5 text-xs text-foreground sm:col-span-2"
                              />
                              <input
                                type="text"
                                placeholder="Alt text"
                                {...register(`images.${index}.altText`)}
                                className="rounded border border-border bg-card px-3 py-1.5 text-xs text-foreground"
                              />
                              <input
                                type="number"
                                placeholder="Thứ tự"
                                {...register(`images.${index}.sortOrder`, {
                                  valueAsNumber: true,
                                })}
                                className="rounded border border-border bg-card px-3 py-1.5 text-xs text-foreground"
                              />
                              <input
                                type="text"
                                placeholder="Chú thích (VI)"
                                {...register(`images.${index}.captionVi`)}
                                className="rounded border border-border bg-card px-3 py-1.5 text-xs text-foreground"
                              />
                              <input
                                type="text"
                                placeholder="Caption (EN)"
                                {...register(`images.${index}.captionEn`)}
                                className="rounded border border-border bg-card px-3 py-1.5 text-xs text-foreground"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "seo" && (
                <div className="space-y-5">
                  <div className="space-y-3 border-b border-border pb-5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                      SEO Tiếng Việt
                    </h4>
                    <input
                      type="text"
                      placeholder="SEO Title (VI)"
                      {...register("seoTitleVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                    <textarea
                      rows={2}
                      placeholder="Meta Description (VI)"
                      {...register("seoDescriptionVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                    <input
                      type="text"
                      placeholder="OG Image URL (VI)"
                      {...register("ogImageUrlVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                      SEO English
                    </h4>
                    <input
                      type="text"
                      placeholder="SEO Title (EN)"
                      {...register("seoTitleEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                    <textarea
                      rows={2}
                      placeholder="Meta Description (EN)"
                      {...register("seoDescriptionEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                    <input
                      type="text"
                      placeholder="OG Image URL (EN)"
                      {...register("ogImageUrlEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Metadata & Publishing Settings */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-md border border-border bg-card p-5 shadow-xs space-y-4">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Thông tin dự án
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">
                  Slug *
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSlug}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                >
                  <Sparkles className="h-3 w-3" />
                  Tạo từ tên
                </button>
              </div>
              <input
                type="text"
                {...register("slug")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
              {errors.slug && (
                <p className="text-xs text-red-600">{errors.slug.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Danh mục *
              </label>
              <select
                {...register("categoryId")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameVi}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Địa điểm *
              </label>
              <input
                type="text"
                {...register("location")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
              {errors.location && (
                <p className="text-xs text-red-600">
                  {errors.location.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Chủ đầu tư
              </label>
              <input
                type="text"
                {...register("investor")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Quy mô xây dựng
              </label>
              <input
                type="text"
                placeholder="VD: 1 Hầm, 3 Tầng · 480 m²"
                {...register("constructionScale")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-foreground">
                  Ngày bắt đầu
                </label>
                <input
                  type="date"
                  {...register("startDate")}
                  className="w-full rounded-md border border-border bg-surface px-2.5 py-2 text-xs text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-foreground">
                  Ngày hoàn thành
                </label>
                <input
                  type="date"
                  {...register("completionDate")}
                  className="w-full rounded-md border border-border bg-surface px-2.5 py-2 text-xs text-foreground"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-foreground">
                  Ảnh đại diện (Thumbnail)
                </label>
                <button
                  type="button"
                  onClick={() => setPickerMode("thumbnail")}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                >
                  <ImageIcon className="h-3 w-3" />
                  Chọn / Tải lên
                </button>
              </div>
              {thumbnailUrl && (
                <div className="relative overflow-hidden rounded-md border border-border bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailUrl}
                    alt="Thumbnail preview"
                    className="h-36 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setValue("thumbnailUrl", "")}
                    className="absolute right-2 top-2 rounded bg-black/70 px-2 py-1 text-[10px] text-white hover:bg-red-600"
                  >
                    Xóa ảnh
                  </button>
                </div>
              )}
              <input
                type="text"
                placeholder="https://..."
                {...register("thumbnailUrl")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
            </div>
          </div>

          <div className="rounded-md border border-border bg-card p-5 shadow-xs space-y-4">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Trạng thái & Xuất bản
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Tiến độ công trình
              </label>
              <select
                {...register("projectStatus")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              >
                <option value="CONCEPT">Ý tưởng (Concept)</option>
                <option value="IN_PROGRESS">Đang thực hiện (In Progress)</option>
                <option value="COMPLETED">Hoàn thành (Completed)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Trạng thái xuất bản
              </label>
              <select
                {...register("publishStatus")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              >
                <option value="DRAFT">Draft (Nháp)</option>
                <option value="PUBLISHED" disabled={!canPublish}>
                  Published (Xuất bản){!canPublish ? " — Cần quyền publish" : ""}
                </option>
                <option value="ARCHIVED">Archived (Lưu trữ)</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 pt-1 text-xs font-medium text-foreground">
              <input type="checkbox" {...register("featured")} />
              <span>Đánh dấu là Dự án tiêu biểu (Featured)</span>
            </label>
          </div>
        </div>
      </div>
      <MediaPickerModal
        open={pickerMode !== null}
        mode={pickerMode === "gallery" ? "multiple" : "single"}
        title={
          pickerMode === "gallery"
            ? "Chọn nhiều ảnh cho Gallery dự án"
            : "Chọn ảnh đại diện dự án"
        }
        onClose={() => setPickerMode(null)}
        onSelect={handleMediaSelected}
      />
    </form>
  );
}
