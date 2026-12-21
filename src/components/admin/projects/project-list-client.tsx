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
  Star,
  Building2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

export interface AdminProjectListItem {
  id: string;
  slug: string;
  title: string;
  categoryName: string;
  categoryId: string;
  location: string;
  featured: boolean;
  projectStatus: "CONCEPT" | "IN_PROGRESS" | "COMPLETED";
  publishStatus: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  thumbnailUrl: string | null;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

interface CategoryOption {
  id: string;
  nameVi: string;
}

interface ProjectListClientProps {
  items: AdminProjectListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: CategoryOption[];
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    canPublish: boolean;
  };
}

const PUBLISH_BADGE: Record<string, string> = {
  PUBLISHED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  DRAFT: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  SCHEDULED: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  ARCHIVED: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300",
};

const PROJECT_STATUS_LABEL: Record<string, string> = {
  CONCEPT: "Ý tưởng",
  IN_PROGRESS: "Đang thi công",
  COMPLETED: "Hoàn thành",
};

export function ProjectListClient({
  items,
  total,
  page,
  totalPages,
  categories,
  permissions,
}: ProjectListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(
    searchParams?.get("search") || ""
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectListItem | null>(
    null
  );
  const [bulkActionPending, setBulkActionPending] = useState<
    "PUBLISH" | "DRAFT" | "ARCHIVE" | "DELETE" | null
  >(null);
  const [busy, setBusy] = useState(false);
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
    router.push(`/admin/projects?${params.toString()}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ search: searchInput.trim(), page: "1" });
  }

  function toggleSelectAll(checked: boolean) {
    setSelectedIds(checked ? items.map((i) => i.id) : []);
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function confirmDeleteSingle() {
    if (!deleteTarget) return;
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Không thể xóa dự án.",
        });
      } else {
        setToast({
          type: "success",
          message: `Đã xóa mềm dự án "${deleteTarget.title}".`,
        });
        setDeleteTarget(null);
        router.refresh();
      }
    } catch {
      setToast({ type: "error", message: "Lỗi kết nối khi xóa dự án." });
    } finally {
      setBusy(false);
    }
  }

  async function executeBulkAction() {
    if (!bulkActionPending || selectedIds.length === 0) return;
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/admin/projects/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, action: bulkActionPending }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error || "Không thể thực hiện thao tác hàng loạt.",
        });
      } else {
        setToast({
          type: "success",
          message: `Đã cập nhật ${selectedIds.length} dự án.`,
        });
        setSelectedIds([]);
        setBulkActionPending(null);
        router.refresh();
      }
    } catch {
      setToast({ type: "error", message: "Lỗi kết nối máy chủ." });
    } finally {
      setBusy(false);
    }
  }

  const allSelected =
    items.length > 0 && items.every((item) => selectedIds.includes(item.id));

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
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

      {/* Top Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center">
        <div>
          <h2 className="font-sans text-base font-semibold text-foreground">
            Danh sách dự án ({total})
          </h2>
          <p className="text-xs text-muted-foreground">
            Chỉ dự án ở trạng thái Published mới hiển thị trên Public Website.
          </p>
        </div>

        {permissions.canCreate && (
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 self-start rounded-md bg-foreground px-4 py-2.5 text-xs font-semibold text-background transition-colors hover:bg-accent hover:text-accent-foreground lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Tạo dự án mới</span>
          </Link>
        )}
      </div>

      {/* Filters & Search */}
      <div className="grid gap-3 rounded-md border border-border bg-card p-4 shadow-xs md:grid-cols-12">
        <form
          onSubmit={handleSearchSubmit}
          className="relative md:col-span-4 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên, slug, địa điểm..."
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
          value={searchParams?.get("publishStatus") || ""}
          onChange={(e) =>
            pushParams({ publishStatus: e.target.value, page: "1" })
          }
          aria-label="Lọc trạng thái xuất bản"
          className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground md:col-span-2"
        >
          <option value="">Tất cả xuất bản</option>
          <option value="DRAFT">Draft (Nháp)</option>
          <option value="PUBLISHED">Published (Đã xuất bản)</option>
          <option value="ARCHIVED">Archived (Lưu trữ)</option>
        </select>

        <select
          value={searchParams?.get("projectStatus") || ""}
          onChange={(e) =>
            pushParams({ projectStatus: e.target.value, page: "1" })
          }
          aria-label="Lọc tiến độ dự án"
          className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground md:col-span-2"
        >
          <option value="">Tất cả tiến độ</option>
          <option value="CONCEPT">Ý tưởng</option>
          <option value="IN_PROGRESS">Đang thi công</option>
          <option value="COMPLETED">Hoàn thành</option>
        </select>

        <select
          value={searchParams?.get("categoryId") || ""}
          onChange={(e) =>
            pushParams({ categoryId: e.target.value, page: "1" })
          }
          aria-label="Lọc danh mục"
          className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground md:col-span-2"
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
          <option value="createdAt:asc">Cũ nhất</option>
          <option value="updatedAt:desc">Cập nhật gần nhất</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-accent/40 bg-accent/10 px-4 py-2.5 text-xs">
          <span className="font-medium text-foreground">
            Đã chọn {selectedIds.length} dự án
          </span>
          <div className="flex flex-wrap gap-2">
            {permissions.canPublish && (
              <>
                <button
                  type="button"
                  onClick={() => setBulkActionPending("PUBLISH")}
                  className="rounded border border-border bg-card px-2.5 py-1 font-medium text-foreground hover:border-accent"
                >
                  Xuất bản
                </button>
                <button
                  type="button"
                  onClick={() => setBulkActionPending("DRAFT")}
                  className="rounded border border-border bg-card px-2.5 py-1 font-medium text-foreground hover:border-accent"
                >
                  Chuyển Nháp
                </button>
                <button
                  type="button"
                  onClick={() => setBulkActionPending("ARCHIVE")}
                  className="rounded border border-border bg-card px-2.5 py-1 font-medium text-foreground hover:border-accent"
                >
                  Lưu trữ
                </button>
              </>
            )}
            {permissions.canDelete && (
              <button
                type="button"
                onClick={() => setBulkActionPending("DELETE")}
                className="rounded bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700"
              >
                Xóa mềm
              </button>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-md border border-border bg-card shadow-xs">
        {items.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="mx-auto h-8 w-8 text-muted" />
            <p className="mt-3 text-sm font-medium text-foreground">
              Chưa có dự án nào phù hợp
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Nhấn &quot;Tạo dự án mới&quot; để thêm công trình vào hệ thống.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                      aria-label="Chọn tất cả"
                    />
                  </th>
                  <th className="px-4 py-3">Dự án</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Địa điểm</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                  <th className="px-4 py-3">Người cập nhật</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSelectOne(item.id)}
                        aria-label={`Chọn ${item.title}`}
                      />
                    </td>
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
                            <Building2 className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/projects/${item.id}`}
                            className="block max-w-52 truncate font-medium text-foreground hover:text-accent"
                          >
                            {item.title}
                          </Link>
                          <p className="max-w-52 truncate text-[11px] text-muted">
                            /{item.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      {item.categoryName}
                    </td>
                    <td className="max-w-40 truncate px-4 py-3 text-muted-foreground">
                      {item.location}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-flex w-fit rounded px-2 py-0.5 text-[10px] font-semibold ${
                            PUBLISH_BADGE[item.publishStatus] || ""
                          }`}
                        >
                          {item.publishStatus}
                        </span>
                        <span className="text-[11px] text-muted">
                          {PROJECT_STATUS_LABEL[item.projectStatus] ||
                            item.projectStatus}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {item.featured ? (
                        <Star className="h-4 w-4 fill-accent text-accent" />
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {item.updatedBy}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/projects/${item.id}`}
                          title="Xem chi tiết"
                          className="rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        {permissions.canUpdate && (
                          <Link
                            href={`/admin/projects/${item.id}/edit`}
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
                            title="Xóa dự án"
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

        {/* Pagination */}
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

      {/* Single Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa mềm dự án"
        description={`Dự án "${deleteTarget?.title}" sẽ được ẩn khỏi hệ thống (Soft Delete) và chuyển về trạng thái Archived. Dữ liệu liên quan trong Media Library sẽ được giữ nguyên.`}
        confirmLabel="Xóa dự án"
        loading={busy}
        onConfirm={confirmDeleteSingle}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Bulk Action Confirm */}
      <ConfirmDialog
        open={Boolean(bulkActionPending)}
        title="Xác nhận thao tác hàng loạt"
        description={`Áp dụng thao tác "${bulkActionPending}" cho ${selectedIds.length} dự án đã chọn?`}
        confirmLabel="Thực hiện"
        destructive={bulkActionPending === "DELETE"}
        loading={busy}
        onConfirm={executeBulkAction}
        onCancel={() => setBulkActionPending(null)}
      />
    </div>
  );
}
