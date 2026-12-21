"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  X,
  Upload,
  Search,
  Check,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
  Ban,
} from "lucide-react";

export interface MediaAssetItem {
  id: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storageBucket: string;
  storagePath: string;
  publicUrl: string;
  altText: string | null;
  createdAt: string;
}

interface MediaPickerModalProps {
  open: boolean;
  mode: "single" | "multiple";
  title?: string;
  onClose: () => void;
  onSelect: (selected: MediaAssetItem[]) => void;
}

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaPickerModal({
  open,
  mode,
  title,
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const [items, setItems] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [mimeFilter, setMimeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedMap, setSelectedMap] = useState<Map<string, MediaAssetItem>>(
    new Map()
  );

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadFileName, setUploadFileName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchMedia = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "18",
      });
      if (search.trim()) params.set("search", search.trim());
      if (mimeFilter) params.set("mimeType", mimeFilter);

      const res = await fetch(`/api/admin/media?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể tải thư viện media.");
        return;
      }
      setItems(data.items || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setErrorMsg("Lỗi kết nối khi tải thư viện media.");
    } finally {
      setLoading(false);
    }
  }, [page, search, mimeFilter]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      pageSize: "18",
    });
    if (search.trim()) params.set("search", search.trim());
    if (mimeFilter) params.set("mimeType", mimeFilter);

    fetch(`/api/admin/media?${params.toString()}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setErrorMsg(data.error || "Không thể tải thư viện media.");
          return;
        }
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        if (active) setErrorMsg("Lỗi kết nối khi tải thư viện media.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, page, search, mimeFilter]);

  function handleClose() {
    setSelectedMap(new Map());
    onClose();
  }

  function toggleSelect(item: MediaAssetItem) {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      if (mode === "single") {
        if (next.has(item.id)) next.clear();
        else {
          next.clear();
          next.set(item.id, item);
        }
        return next;
      }
      if (next.has(item.id)) next.delete(item.id);
      else next.set(item.id, item);
      return next;
    });
  }

  function uploadSingleWithProgress(file: File): Promise<MediaAssetItem> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setUploadProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        xhrRef.current = null;
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300 && parsed.items?.[0]) {
            resolve(parsed.items[0] as MediaAssetItem);
          } else {
            reject(new Error(parsed.error || "Upload thất bại."));
          }
        } catch {
          reject(new Error("Phản hồi máy chủ không hợp lệ."));
        }
      };

      xhr.onerror = () => {
        xhrRef.current = null;
        reject(new Error("Lỗi mạng khi tải ảnh lên."));
      };

      xhr.onabort = () => {
        xhrRef.current = null;
        reject(new Error("Đã hủy tải lên."));
      };

      const fd = new FormData();
      fd.append("files", file);
      xhr.open("POST", "/api/admin/media");
      xhr.send(fd);
    });
  }

  async function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg("");

    const files = Array.from(fileList);
    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        setErrorMsg(
          `Tệp "${file.name}" không hợp lệ. Chỉ chấp nhận JPG, PNG, WebP, AVIF.`
        );
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setErrorMsg(`Tệp "${file.name}" vượt quá giới hạn 5MB.`);
        return;
      }
    }

    setUploading(true);
    try {
      const newlyUploaded: MediaAssetItem[] = [];
      for (const file of files) {
        setUploadFileName(file.name);
        setUploadProgress(0);
        const asset = await uploadSingleWithProgress(file);
        newlyUploaded.push(asset);
      }

      await fetchMedia();
      setSelectedMap((prev) => {
        const next = mode === "single" ? new Map() : new Map(prev);
        for (const a of newlyUploaded) {
          if (mode === "single") {
            next.clear();
          }
          next.set(a.id, a);
        }
        return next;
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload thất bại.");
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleCancelUpload() {
    if (xhrRef.current) {
      xhrRef.current.abort();
    }
  }

  if (!open) return null;

  const selectedList = Array.from(selectedMap.values());

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={uploading ? undefined : handleClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-md border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="font-sans text-base font-semibold text-foreground">
              {title ||
                (mode === "single"
                  ? "Chọn ảnh từ Media Library"
                  : "Chọn nhiều ảnh cho Gallery")}
            </h3>
            <p className="text-xs text-muted-foreground">
              Hỗ trợ JPG, PNG, WebP, AVIF (tối đa 5MB/ảnh) · Lưu trữ trên Supabase Storage
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={uploading}
            aria-label="Đóng"
            className="rounded p-1.5 text-muted hover:bg-surface hover:text-foreground disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Upload & Filter Bar */}
        <div className="space-y-3 border-b border-border bg-surface/60 px-5 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Tìm tên ảnh..."
                  className="h-8 w-48 rounded border border-border bg-card pl-8 pr-2.5 text-xs text-foreground focus:border-accent focus:outline-none"
                />
              </div>

              <select
                value={mimeFilter}
                onChange={(e) => {
                  setMimeFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Lọc định dạng"
                className="h-8 rounded border border-border bg-card px-2.5 text-xs text-foreground"
              >
                <option value="">Tất cả định dạng</option>
                <option value="image/jpeg">JPG / JPEG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
                <option value="image/avif">AVIF</option>
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-foreground px-3.5 py-2 text-xs font-semibold text-background hover:bg-accent hover:text-accent-foreground">
              <Upload className="h-3.5 w-3.5" />
              <span>Tải ảnh lên</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple={mode === "multiple"}
                disabled={uploading}
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="sr-only"
              />
            </label>
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="rounded border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-foreground">
                  Đang tải lên: {uploadFileName} ({uploadProgress}%)
                </span>
                <button
                  type="button"
                  onClick={handleCancelUpload}
                  className="inline-flex items-center gap-1 text-red-600 hover:underline"
                >
                  <Ban className="h-3.5 w-3.5" />
                  Hủy upload
                </button>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full bg-accent transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-center gap-2 rounded border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-foreground">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Media Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex h-52 items-center justify-center text-xs text-muted">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang tải thư viện media...
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/50 text-center">
              <ImageIcon className="h-8 w-8 text-muted" />
              <p className="mt-2 text-xs font-medium text-foreground">
                Chưa có hình ảnh nào
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Nhấn &quot;Tải ảnh lên&quot; để upload hình ảnh mới lên Supabase Storage.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {items.map((item) => {
                const isSelected = selectedMap.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelect(item)}
                    className={`group relative overflow-hidden rounded-md border text-left transition-all ${
                      isSelected
                        ? "border-accent ring-2 ring-accent"
                        : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <div className="aspect-square w-full overflow-hidden bg-surface">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.publicUrl}
                        alt={item.altText || item.originalName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {isSelected && (
                      <div className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-foreground shadow">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                    <div className="p-1.5">
                      <p className="truncate text-[11px] font-medium text-foreground">
                        {item.originalName}
                      </p>
                      <p className="text-[10px] text-muted">
                        {formatBytes(item.sizeBytes)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>
              Đã chọn: <strong className="text-foreground">{selectedList.length}</strong>
            </span>
            {totalPages > 1 && (
              <div className="ml-3 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded border border-border px-2 py-0.5 disabled:opacity-40"
                >
                  Trước
                </button>
                <span>
                  {page}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded border border-border px-2 py-0.5 disabled:opacity-40"
                >
                  Sau
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              disabled={uploading}
              className="rounded-md border border-border px-4 py-2 font-medium text-foreground hover:bg-surface"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={selectedList.length === 0 || uploading}
              onClick={() => {
                onSelect(selectedList);
                setSelectedMap(new Map());
                onClose();
              }}
              className="rounded-md bg-foreground px-4 py-2 font-semibold text-background hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
            >
              Sử dụng ảnh đã chọn
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
