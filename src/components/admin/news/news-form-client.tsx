"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Save,
  Sparkles,
  AlertCircle,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { postFormSchema, type PostFormValues } from "@/modules/news/schema";
import { slugifyText } from "@/modules/projects/schema";
import { RichTextEditor } from "@/components/admin/news/rich-text-editor";
import {
  MediaPickerModal,
  type MediaAssetItem,
} from "@/components/admin/media/media-picker-modal";

interface NewsFormClientProps {
  mode: "create" | "edit";
  postId?: string;
  categories: Array<{ id: string; nameVi: string }>;
  authors: Array<{ id: string; fullName: string; username: string }>;
  canPublish: boolean;
  initialValues?: Partial<PostFormValues>;
}

export function NewsFormClient({
  mode,
  postId,
  categories,
  authors,
  canPublish,
  initialValues,
}: NewsFormClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"vi" | "en" | "seo">("vi");
  const [serverError, setServerError] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [pickerTarget, setPickerTarget] = useState<
    "thumbnail" | "ogVi" | "ogEn" | null
  >(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PostFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(postFormSchema) as any,
    defaultValues: {
      slug: initialValues?.slug ?? "",
      categoryId: initialValues?.categoryId ?? categories[0]?.id ?? "",
      authorId: initialValues?.authorId ?? authors[0]?.id ?? "",
      status: initialValues?.status ?? "DRAFT",
      scheduledAt: initialValues?.scheduledAt ?? "",
      thumbnailUrl: initialValues?.thumbnailUrl ?? "",
      readTime: initialValues?.readTime ?? 4,
      tags: initialValues?.tags ?? [],
      titleVi: initialValues?.titleVi ?? "",
      excerptVi: initialValues?.excerptVi ?? "",
      contentVi: initialValues?.contentVi ?? "",
      seoTitleVi: initialValues?.seoTitleVi ?? "",
      seoDescriptionVi: initialValues?.seoDescriptionVi ?? "",
      ogImageUrlVi: initialValues?.ogImageUrlVi ?? "",
      titleEn: initialValues?.titleEn ?? "",
      excerptEn: initialValues?.excerptEn ?? "",
      contentEn: initialValues?.contentEn ?? "",
      seoTitleEn: initialValues?.seoTitleEn ?? "",
      seoDescriptionEn: initialValues?.seoDescriptionEn ?? "",
      ogImageUrlEn: initialValues?.ogImageUrlEn ?? "",
    },
  });

  const titleVi = watch("titleVi");
  const status = watch("status");
  const thumbnailUrl = watch("thumbnailUrl");
  const tags = watch("tags");

  function handleAddTag() {
    const val = tagInput.trim();
    if (val && !tags.includes(val)) {
      setValue("tags", [...tags, val]);
    }
    setTagInput("");
  }

  function handleMediaSelected(selected: MediaAssetItem[]) {
    if (!selected[0]) return;
    const url = selected[0].publicUrl;
    if (pickerTarget === "thumbnail") setValue("thumbnailUrl", url);
    if (pickerTarget === "ogVi") setValue("ogImageUrlVi", url);
    if (pickerTarget === "ogEn") setValue("ogImageUrlEn", url);
    setPickerTarget(null);
  }

  async function onSubmit(values: PostFormValues) {
    setServerError("");
    try {
      const endpoint =
        mode === "create" ? "/api/admin/news" : `/api/admin/news/${postId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || "Không thể lưu bài viết.");
        return;
      }

      router.push("/admin/news");
      router.refresh();
    } catch {
      setServerError("Lỗi kết nối máy chủ khi lưu bài viết.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/news"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h2 className="font-sans text-lg font-semibold text-foreground">
              {mode === "create" ? "Viết bài mới" : "Chỉnh sửa bài viết"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Nội dung được làm sạch (sanitize) trước khi lưu để đảm bảo an toàn XSS.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-xs font-semibold text-background hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{isSubmitting ? "Đang lưu..." : "Lưu bài viết"}</span>
        </button>
      </div>

      {serverError && (
        <div className="flex items-center gap-2.5 rounded-md border border-red-500/40 bg-red-500/10 p-4 text-xs text-foreground">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <p>{serverError}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-md border border-border bg-card shadow-xs">
            <div className="flex flex-wrap border-b border-border px-4">
              {[
                { key: "vi", label: "Tiếng Việt (Bắt buộc)" },
                { key: "en", label: "Tiếng Anh (Tùy chọn)" },
                { key: "seo", label: "SEO Metadata" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as "vi" | "en" | "seo")}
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
                      Tiêu đề (VI) *
                    </label>
                    <input
                      type="text"
                      {...register("titleVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                    />
                    {errors.titleVi && (
                      <p className="text-xs text-red-600">
                        {errors.titleVi.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Tóm tắt (Excerpt VI) *
                    </label>
                    <textarea
                      rows={2}
                      {...register("excerptVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                    />
                    {errors.excerptVi && (
                      <p className="text-xs text-red-600">
                        {errors.excerptVi.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Nội dung bài viết (VI) *
                    </label>
                    <Controller
                      control={control}
                      name="contentVi"
                      render={({ field }) => (
                        <RichTextEditor
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Nhập nội dung bài viết..."
                        />
                      )}
                    />
                    {errors.contentVi && (
                      <p className="text-xs text-red-600">
                        {errors.contentVi.message}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "en" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Article Title (EN)
                    </label>
                    <input
                      type="text"
                      {...register("titleEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Excerpt (EN)
                    </label>
                    <textarea
                      rows={2}
                      {...register("excerptEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Content (EN)
                    </label>
                    <Controller
                      control={control}
                      name="contentEn"
                      render={({ field }) => (
                        <RichTextEditor
                          value={field.value || ""}
                          onChange={field.onChange}
                          placeholder="Write English content..."
                        />
                      )}
                    />
                  </div>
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
                      placeholder="SEO Description (VI)"
                      {...register("seoDescriptionVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="OG Image URL (VI)"
                        {...register("ogImageUrlVi")}
                        className="flex-1 rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => setPickerTarget("ogVi")}
                        className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface"
                      >
                        Chọn ảnh
                      </button>
                    </div>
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
                      placeholder="SEO Description (EN)"
                      {...register("seoDescriptionEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="OG Image URL (EN)"
                        {...register("ogImageUrlEn")}
                        className="flex-1 rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => setPickerTarget("ogEn")}
                        className="rounded-md border border-border px-3 py-2 text-xs hover:bg-surface"
                      >
                        Select
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-md border border-border bg-card p-5 shadow-xs space-y-4">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Thông tin xuất bản
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">
                  Slug *
                </label>
                <button
                  type="button"
                  onClick={() =>
                    titleVi &&
                    setValue("slug", slugifyText(titleVi), {
                      shouldValidate: true,
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                >
                  <Sparkles className="h-3 w-3" />
                  Tạo từ tiêu đề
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
                Tác giả
              </label>
              <select
                {...register("authorId")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName} (@{a.username})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Thời gian đọc (phút)
              </label>
              <input
                type="number"
                min={1}
                {...register("readTime", { valueAsNumber: true })}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Trạng thái
              </label>
              <select
                {...register("status")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              >
                <option value="DRAFT">Draft (Nháp)</option>
                <option value="PUBLISHED" disabled={!canPublish}>
                  Published (Xuất bản){!canPublish ? " — Cần news:publish" : ""}
                </option>
                <option value="SCHEDULED" disabled={!canPublish}>
                  Scheduled (Hẹn giờ){!canPublish ? " — Cần news:publish" : ""}
                </option>
                <option value="ARCHIVED">Archived (Lưu trữ)</option>
              </select>
            </div>

            {status === "SCHEDULED" && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-foreground">
                  Thời gian xuất bản *
                </label>
                <input
                  type="datetime-local"
                  {...register("scheduledAt")}
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                />
                {errors.scheduledAt && (
                  <p className="text-xs text-red-600">
                    {errors.scheduledAt.message}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-foreground">
                  Ảnh đại diện (Featured Image)
                </label>
                <button
                  type="button"
                  onClick={() => setPickerTarget("thumbnail")}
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

            <div className="space-y-2">
              <label className="block text-xs font-medium text-foreground">
                Thẻ (Tags)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Nhập tag rồi Enter..."
                  className="flex-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-surface"
                >
                  Thêm
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded bg-surface px-2 py-0.5 text-[11px] text-foreground"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "tags",
                          tags.filter((t) => t !== tag)
                        )
                      }
                      aria-label={`Xóa ${tag}`}
                      className="text-muted hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerTarget !== null}
        mode="single"
        title="Chọn hình ảnh"
        onClose={() => setPickerTarget(null)}
        onSelect={handleMediaSelected}
      />
    </form>
  );
}
