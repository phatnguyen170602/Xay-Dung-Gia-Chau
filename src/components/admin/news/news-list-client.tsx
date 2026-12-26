"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Newspaper,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Globe,
  EyeOff,
} from "lucide-react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

export interface AdminPostListItem {
  id: string;
  slug: string;
  title: string;
  categoryName: string;
  authorName: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  thumbnailUrl: string | null;
  readTime: number;
  publishedAt: string | null;
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface NewsListClientProps {
  items: AdminPostListItem[];
  total: number;
  page: number;
  totalPages: number;
  categories: Array<{ id: string; nameVi: string }>;
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    canPublish: boolean;
  };
}

const STATUS_BADGE: Record<string, string> = {
  PUBLISHED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  DRAFT: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  SCHEDULED: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  ARCHIVED: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300",
};

export function NewsListClient({
  items,
  total,
  page,
  totalPages,
  categories,
  permissions,
}: NewsListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(
    searchParams?.get("search") || ""
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminPostListItem | null>(
    null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function pushParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    for (const [k, v] of Object.entries(updates)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    router.push(`/admin/news?${params.toString()}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ search: searchInput.trim(), page: "1" });
  }

  async function togglePublish(item: AdminPostListItem) {
    const nextStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setBusyId(item.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/news/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Không thể thay đổi trạng thái bài viết.",
        });
      } else {
        setToast({
          type: "success",
          message:
            nextStatus === "PUBLISHED"
              ? `Đã xuất bản "${item.title}".`
              : `Đã chuyển "${item.title}" về Draft.`,
        });
        router.refresh();
      }
    } catch {
      setToast({ type: "error", message: "Lỗi kết nối máy chủ." });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/news/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Không thể xóa bài viết.",
        });
      } else {
        setToast({
          type: "success",
          message: `Đã xóa mềm bài viết "${deleteTarget.title}".`,
        });
        setDeleteTarget(null);
        router.refresh();
      }
    } catch {
      setToast({ type: "error", message: "Lỗi kết nối khi xóa bài viết." });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-xs ${
            toast.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-foreground"
              : "border-red-500/40 bg-red-500/10 text-foreground"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-muted hover:text-foreground"
          >
            Đóng
          </button>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center">
        <div>
          <h2 className="font-sans text-base font-semibold text-foreground">
            Danh sách bài viết ({total})
          </h2>
          <p className="text-xs text-muted-foreground">
            Hỗ trợ Draft, Published, Scheduled (xuất bản đúng hẹn) và Archived.
          </p>
        </div>
        {permissions.canCreate && (
          <Link
            href="/admin/news/new"
            className="inline-flex items-center gap-2 self-start rounded-md bg-foreground px-4 py-2.5 text-xs font-semibold text-background transition-colors hover:bg-accent hover:text-accent-foreground lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Viết bài mới</span>
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-md border border-border bg-card p-4 shadow-xs md:grid-cols-12">
        <form
          onSubmit={handleSearchSubmit}
          className="flex gap-2 md:col-span-5"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tiêu đề, slug..."
              className="h-9 w-full rounded-md border border-border bg-surface pl-8 pr-3 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-9 rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground hover:border-accent"
          >
            Tìm
          </button>
        </form>

        <select
          value={searchParams?.get("status") || ""}
          onChange={(e) => pushParams({ status: e.target.value, page: "1" })}
          aria-label="Lọc trạng thái"
          className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground md:col-span-2"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        <select
          value={searchParams?.get("categoryId") || ""}
          onChange={(e) =>
            pushParams({ categoryId: e.target.value, page: "1" })
          }
          aria-label="Lọc danh mục"
          className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground md:col-span-3"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameVi}
            </option>
          ))}
        </select>

        <select
          value={`${searchParams?.get("sortBy") || "createdAt"}:${
            searchParams?.get("sortDir") || "desc"
          }`}
          onChange={(e) => {
            const [sortBy, sortDir] = e.target.value.split(":");
            pushParams({ sortBy, sortDir, page: "1" });
          }}
          aria-label="Sắp xếp"
          className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground md:col-span-2"
        >
          <option value="createdAt:desc">Mới nhất</option>
          <option value="publishedAt:desc">Ngày xuất bản</option>
          <option value="updatedAt:desc">Cập nhật gần nhất</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-md border border-border bg-card shadow-xs">
        {items.length === 0 ? (
          <div className="p-12 text-center">
            <Newspaper className="mx-auto h-8 w-8 text-muted" />
            <p className="mt-3 text-sm font-medium text-foreground">
              Chưa có bài viết nào phù hợp
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Nhấn &quot;Viết bài mới&quot; để tạo bài viết đầu tiên.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Bài viết</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Tác giả</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Ngày xuất bản</th>
                  <th className="px-4 py-3">Ngày cập nhật</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {item.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            className="h-10 w-14 shrink-0 rounded-sm border border-border object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-muted">
                            <Newspaper className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/news/${item.id}`}
                            className="block max-w-60 truncate font-medium text-foreground hover:text-accent"
                          >
                            {item.title}
                          </Link>
                          <p className="max-w-60 truncate text-[11px] text-muted">
                            /{item.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      {item.categoryName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {item.authorName}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[10px] font-semibold ${
                          STATUS_BADGE[item.status] || ""
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {item.publishedAt
                        ? new Date(item.publishedAt).toLocaleDateString("vi-VN")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {new Date(item.updatedAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/news/${item.id}`}
                          title="Xem trước (Preview)"
                          className="rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        {permissions.canPublish && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => togglePublish(item)}
                            title={
                              item.status === "PUBLISHED"
                                ? "Gỡ xuất bản"
                                : "Xuất bản"
                            }
                            className="rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground disabled:opacity-40"
                          >
                            {item.status === "PUBLISHED" ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Globe className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                        {permissions.canUpdate && (
                          <Link
                            href={`/admin/news/${item.id}/edit`}
                            title="Chỉnh sửa"
                            className="rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {permissions.canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            title="Xóa bài viết"
                            className="rounded p-1.5 text-red-600 hover:bg-red-500/10 dark:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
            <span className="text-muted-foreground">
              Trang {page} / {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => pushParams({ page: String(page - 1) })}
                className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-foreground disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Trước
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => pushParams({ page: String(page + 1) })}
                className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-foreground disabled:opacity-40"
              >
                Sau
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa mềm bài viết"
        description={`Bài viết "${deleteTarget?.title}" sẽ bị ẩn khỏi hệ thống (Soft Delete) và chuyển về Archived.`}
        confirmLabel="Xóa bài viết"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
