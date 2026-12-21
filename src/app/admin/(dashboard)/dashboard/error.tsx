"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-md border border-border bg-card p-8 text-center shadow-xs">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-sans text-lg font-semibold text-foreground">
        Không thể tải dữ liệu Dashboard
      </h2>
      <p className="mt-2 text-xs text-muted-foreground">
        Đã xảy ra lỗi khi truy vấn thống kê từ cơ sở dữ liệu. Vui lòng thử lại.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-accent hover:text-accent-foreground"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Thử lại
      </button>
    </div>
  );
}
