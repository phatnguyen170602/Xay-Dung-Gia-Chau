import { ShieldCheck } from "lucide-react";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  grantedPermissions: string[];
  stats?: Array<{ label: string; value: number }>;
}

export function AdminModulePlaceholder({
  title,
  description,
  grantedPermissions,
  stats,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-md border border-border bg-card p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-1.5">
            <h2 className="font-sans text-xl font-semibold text-foreground">
              {title}
            </h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            Server RBAC Verified
          </span>
        </div>

        {stats && stats.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-md border border-border bg-surface p-4"
              >
                <p className="text-xs text-muted">{stat.label}</p>
                <p className="mt-1 font-sans text-2xl font-semibold text-foreground">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 border-t border-border pt-4">
          <p className="text-xs text-muted">
            Quyền đang áp dụng cho phiên hiện tại:
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {grantedPermissions.map((perm) => (
              <code
                key={perm}
                className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] text-foreground"
              >
                {perm}
              </code>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-md border border-dashed border-border bg-card/50 p-8 text-center">
        <p className="text-sm font-medium text-foreground">
          Khung giao diện module {title} đã sẵn sàng
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Các thao tác CRUD chi tiết sẽ được triển khai ở các Task tiếp theo.
        </p>
      </div>
    </div>
  );
}
