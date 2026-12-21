import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export function AdminAccessDenied({
  moduleName,
  requiredPermissions,
}: {
  moduleName: string;
  requiredPermissions: string[];
}) {
  return (
    <div className="mx-auto max-w-xl rounded-md border border-border bg-card p-8 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-sans text-lg font-semibold text-foreground">
        Không có quyền truy cập ({moduleName})
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Tài khoản của bạn hiện không có quyền RBAC cần thiết để truy cập phân hệ này.
      </p>
      {requiredPermissions.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          Quyền yêu cầu:{" "}
          <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            {requiredPermissions.join(" | ")}
          </code>
        </p>
      )}
      <div className="mt-6">
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay về Dashboard
        </Link>
      </div>
    </div>
  );
}
