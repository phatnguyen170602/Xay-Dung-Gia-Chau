"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Save,
  Sparkles,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import {
  serviceFormSchema,
  slugifyServiceCode,
  type ServiceFormValues,
} from "@/modules/services/schema";
import { slugifyText } from "@/modules/projects/schema";
import {
  MediaPickerModal,
  type MediaAssetItem,
} from "@/components/admin/media/media-picker-modal";

interface CategoryOption {
  id: string;
  nameVi: string;
}

interface ServiceFormClientProps {
  mode: "create" | "edit";
  serviceId?: string;
  categories: CategoryOption[];
  initialValues?: Partial<ServiceFormValues>;
}

export function ServiceFormClient({
  mode,
  serviceId,
  categories,
  initialValues,
}: ServiceFormClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"vi" | "en" | "seo">("vi");
  const [serverError, setServerError] = useState("");
  const [delivInputVi, setDelivInputVi] = useState("");
  const [delivInputEn, setDelivInputEn] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(serviceFormSchema) as any,
    defaultValues: {
      slug: initialValues?.slug ?? "",
      code: initialValues?.code ?? "",
      categoryId: initialValues?.categoryId ?? categories[0]?.id ?? "",
      timelineVi: initialValues?.timelineVi ?? "",
      timelineEn: initialValues?.timelineEn ?? "",
      featured: initialValues?.featured ?? false,
      publishStatus: initialValues?.publishStatus ?? "DRAFT",
      thumbnailUrl: initialValues?.thumbnailUrl ?? "",
      sortOrder: initialValues?.sortOrder ?? 0,
      titleVi: initialValues?.titleVi ?? "",
      shortDescriptionVi: initialValues?.shortDescriptionVi ?? "",
      fullDescriptionVi: initialValues?.fullDescriptionVi ?? "",
      deliverablesVi: initialValues?.deliverablesVi ?? [],
      seoTitleVi: initialValues?.seoTitleVi ?? "",
      seoDescriptionVi: initialValues?.seoDescriptionVi ?? "",
      ogImageUrlVi: initialValues?.ogImageUrlVi ?? "",
      titleEn: initialValues?.titleEn ?? "",
      shortDescriptionEn: initialValues?.shortDescriptionEn ?? "",
      fullDescriptionEn: initialValues?.fullDescriptionEn ?? "",
      deliverablesEn: initialValues?.deliverablesEn ?? [],
      seoTitleEn: initialValues?.seoTitleEn ?? "",
      seoDescriptionEn: initialValues?.seoDescriptionEn ?? "",
      ogImageUrlEn: initialValues?.ogImageUrlEn ?? "",
      images: [],
    },
  });

  const titleVi = watch("titleVi");
  const thumbnailUrl = watch("thumbnailUrl");
  const deliverablesVi = watch("deliverablesVi");
  const deliverablesEn = watch("deliverablesEn");

  function handleGenerateSlugAndCode() {
    if (titleVi) {
      setValue("slug", slugifyText(titleVi), { shouldValidate: true });
      if (!watch("code")) {
        setValue("code", slugifyServiceCode(titleVi), { shouldValidate: true });
      }
    }
  }

  function addDeliverable(locale: "vi" | "en") {
    if (locale === "vi" && delivInputVi.trim()) {
      setValue("deliverablesVi", [...deliverablesVi, delivInputVi.trim()]);
      setDelivInputVi("");
    }
    if (locale === "en" && delivInputEn.trim()) {
      setValue("deliverablesEn", [...deliverablesEn, delivInputEn.trim()]);
      setDelivInputEn("");
    }
  }

  function handleMediaSelected(selected: MediaAssetItem[]) {
    if (selected[0]) {
      setValue("thumbnailUrl", selected[0].publicUrl, { shouldDirty: true });
    }
    setPickerOpen(false);
  }

  async function onSubmit(values: ServiceFormValues) {
    setServerError("");
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/services"
          : `/api/admin/services/${serviceId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || "Không thể lưu dịch vụ.");
        return;
      }

      router.push("/admin/services");
      router.refresh();
    } catch {
      setServerError("Lỗi kết nối máy chủ khi lưu dịch vụ.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/services"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h2 className="font-sans text-lg font-semibold text-foreground">
              {mode === "create" ? "Tạo dịch vụ mới" : "Chỉnh sửa dịch vụ"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Quản lý thông tin dịch vụ song ngữ VI/EN, thứ tự hiển thị và SEO.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-xs font-semibold text-background hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{isSubmitting ? "Đang lưu..." : "Lưu dịch vụ"}</span>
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
                      Tên dịch vụ (VI) *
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
                      Mô tả ngắn (VI) *
                    </label>
                    <textarea
                      rows={2}
                      {...register("shortDescriptionVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                    {errors.shortDescriptionVi && (
                      <p className="text-xs text-red-600">
                        {errors.shortDescriptionVi.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Nội dung chi tiết (VI) *
                    </label>
                    <textarea
                      rows={6}
                      {...register("fullDescriptionVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                    />
                    {errors.fullDescriptionVi && (
                      <p className="text-xs text-red-600">
                        {errors.fullDescriptionVi.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Thời gian dự kiến (VI)
                    </label>
                    <input
                      type="text"
                      placeholder="VD: 3 – 5 tháng"
                      {...register("timelineVi")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-foreground">
                      Hạng mục thực hiện (VI)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={delivInputVi}
                        onChange={(e) => setDelivInputVi(e.target.value)}
                        placeholder="Thêm hạng mục..."
                        className="flex-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => addDeliverable("vi")}
                        className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface"
                      >
                        Thêm
                      </button>
                    </div>
                    <ul className="space-y-1">
                      {deliverablesVi.map((d, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded bg-surface px-3 py-1.5 text-xs"
                        >
                          <span>{d}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setValue(
                                "deliverablesVi",
                                deliverablesVi.filter((_, idx) => idx !== i)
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
                      Service Title (EN)
                    </label>
                    <input
                      type="text"
                      {...register("titleEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Short Description (EN)
                    </label>
                    <textarea
                      rows={2}
                      {...register("shortDescriptionEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Full Description (EN)
                    </label>
                    <textarea
                      rows={6}
                      {...register("fullDescriptionEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Estimated Timeline (EN)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 3 – 5 months"
                      {...register("timelineEn")}
                      className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-foreground">
                      Deliverables (EN)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={delivInputEn}
                        onChange={(e) => setDelivInputEn(e.target.value)}
                        placeholder="Add deliverable..."
                        className="flex-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => addDeliverable("en")}
                        className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface"
                      >
                        Add
                      </button>
                    </div>
                    <ul className="space-y-1">
                      {deliverablesEn.map((d, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded bg-surface px-3 py-1.5 text-xs"
                        >
                          <span>{d}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setValue(
                                "deliverablesEn",
                                deliverablesEn.filter((_, idx) => idx !== i)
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

        {/* Right: Metadata */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-md border border-border bg-card p-5 shadow-xs space-y-4">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Cấu hình dịch vụ
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">
                  Slug *
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSlugAndCode}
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
                Mã dịch vụ (Code) *
              </label>
              <input
                type="text"
                placeholder="VD: DV01"
                {...register("code")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
              {errors.code && (
                <p className="text-xs text-red-600">{errors.code.message}</p>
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
                Thứ tự hiển thị
              </label>
              <input
                type="number"
                min={0}
                {...register("sortOrder", { valueAsNumber: true })}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-foreground">
                  Ảnh đại diện (Thumbnail)
                </label>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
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

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Trạng thái xuất bản
              </label>
              <select
                {...register("publishStatus")}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground"
              >
                <option value="DRAFT">Draft (Nháp)</option>
                <option value="PUBLISHED">Published (Xuất bản)</option>
                <option value="ARCHIVED">Archived (Lưu trữ)</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 pt-1 text-xs font-medium text-foreground">
              <input type="checkbox" {...register("featured")} />
              <span>Dịch vụ nổi bật (Featured)</span>
            </label>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        mode="single"
        title="Chọn ảnh đại diện dịch vụ"
        onClose={() => setPickerOpen(false)}
        onSelect={handleMediaSelected}
      />
    </form>
  );
}
