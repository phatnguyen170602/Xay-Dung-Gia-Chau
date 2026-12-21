"use client";

import { useState } from "react";
import { BarChart3, PieChart as PieChartIcon, TrendingUp } from "lucide-react";
import type {
  MonthlyCountPoint,
  ProjectStatusSlice,
} from "@/modules/admin/dashboard";

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-48 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface/50 px-4 text-center">
      <p className="text-xs font-medium text-muted-foreground">{message}</p>
      <p className="mt-1 text-[11px] text-muted">
        Biểu đồ sẽ tự động hiển thị khi có dữ liệu trong PostgreSQL.
      </p>
    </div>
  );
}

export function MonthlyBarChart({
  title,
  subtitle,
  data,
  emptyMessage,
  variant = "bar",
}: {
  title: string;
  subtitle: string;
  data: MonthlyCountPoint[];
  emptyMessage: string;
  variant?: "bar" | "trend";
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="rounded-md border border-border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-sans text-sm font-semibold text-foreground">
            {title}
          </h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {variant === "trend" ? (
          <TrendingUp className="h-4 w-4 shrink-0 text-accent" />
        ) : (
          <BarChart3 className="h-4 w-4 shrink-0 text-accent" />
        )}
      </div>

      {total === 0 ? (
        <ChartEmptyState message={emptyMessage} />
      ) : (
        <div className="space-y-3">
          <div className="flex h-44 items-end gap-2 border-b border-border pb-2 pt-6">
            {data.map((point, idx) => {
              const heightPct = Math.max((point.count / max) * 100, 4);
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={point.key}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="relative flex flex-1 flex-col items-center justify-end h-full"
                >
                  {isHovered && (
                    <div className="absolute -top-6 z-10 whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background shadow">
                      {point.label}: {point.count}
                    </div>
                  )}
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-8 rounded-t-xs transition-all ${
                      variant === "trend"
                        ? isHovered
                          ? "bg-foreground"
                          : "bg-accent"
                        : isHovered
                        ? "bg-accent"
                        : "bg-foreground/85"
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-1">
            {data.map((point) => (
              <span
                key={point.key}
                className="flex-1 truncate text-center text-[10px] text-muted"
              >
                {point.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const STATUS_COLORS: Record<ProjectStatusSlice["status"], string> = {
  CONCEPT: "#78756e",
  IN_PROGRESS: "#8c7355",
  COMPLETED: "#141413",
};

export function ProjectStatusDonutChart({
  data,
}: {
  data: ProjectStatusSlice[];
}) {
  const total = data.reduce((sum, s) => sum + s.count, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments = data.reduce<
    Array<ProjectStatusSlice & { dash: number; offset: number }>
  >((acc, slice) => {
    const prevUsed = acc.reduce((s, item) => s + item.dash, 0);
    const ratio = total > 0 ? slice.count / total : 0;
    const dash = ratio * circumference;
    acc.push({
      ...slice,
      dash,
      offset: -prevUsed,
    });
    return acc;
  }, []);

  return (
    <div className="rounded-md border border-border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-sans text-sm font-semibold text-foreground">
            Phân bổ trạng thái dự án
          </h3>
          <p className="text-xs text-muted-foreground">
            Tỷ lệ theo `ProjectStatus` thực tế
          </p>
        </div>
        <PieChartIcon className="h-4 w-4 shrink-0 text-accent" />
      </div>

      {total === 0 ? (
        <ChartEmptyState message="Chưa có dự án nào trong hệ thống" />
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative h-36 w-36 shrink-0">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="16"
              />
              {segments.map((seg) =>
                seg.dash > 0 ? (
                  <circle
                    key={seg.status}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={STATUS_COLORS[seg.status]}
                    strokeWidth="16"
                    strokeDasharray={`${seg.dash} ${circumference}`}
                    strokeDashoffset={seg.offset}
                  />
                ) : null
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-sans text-2xl font-semibold text-foreground">
                {total}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted">
                Dự án
              </span>
            </div>
          </div>

          <div className="w-full space-y-2.5">
            {data.map((slice) => {
              const pct = total > 0 ? Math.round((slice.count / total) * 100) : 0;
              return (
                <div
                  key={slice.status}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-xs"
                      style={{ backgroundColor: STATUS_COLORS[slice.status] }}
                    />
                    <span className="text-foreground">{slice.label}</span>
                  </div>
                  <span className="font-medium text-muted-foreground">
                    {slice.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
