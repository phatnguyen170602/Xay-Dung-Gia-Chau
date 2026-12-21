"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardRange } from "@/modules/admin/dashboard";

const OPTIONS: Array<{ value: DashboardRange; label: string }> = [
  { value: "3m", label: "3 tháng" },
  { value: "6m", label: "6 tháng" },
  { value: "12m", label: "12 tháng" },
];

export function DashboardRangeFilter({
  currentRange,
}: {
  currentRange: DashboardRange;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function selectRange(range: DashboardRange) {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.set("range", range);
    router.push(`/admin/dashboard?${params.toString()}`);
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-card p-1">
      <span className="hidden items-center gap-1.5 px-2 text-xs text-muted sm:inline-flex">
        <Calendar className="h-3.5 w-3.5" />
        Khoảng thời gian:
      </span>
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => selectRange(opt.value)}
          className={cn(
            "rounded-sm px-2.5 py-1 text-xs font-medium transition-colors",
            currentRange === opt.value
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:bg-surface hover:text-foreground"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
