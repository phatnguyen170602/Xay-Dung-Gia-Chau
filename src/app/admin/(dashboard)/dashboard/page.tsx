import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Building2,
  Hammer,
  CheckCircle2,
  MessageSquare,
  Newspaper,
  Briefcase,
  UserPlus,
  Plus,
  ArrowRight,
  History,
} from "lucide-react";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import {
  getDashboardOverview,
  parseDashboardRange,
} from "@/modules/admin/dashboard";
import { DashboardRangeFilter } from "@/components/admin/range-filter";
import {
  MonthlyBarChart,
  ProjectStatusDonutChart,
} from "@/components/admin/dashboard-charts";

export const metadata: Metadata = {
  title: "Dashboard",
};

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const session = await requireAdminSession();
  const resolvedParams = await searchParams;
  const range = parseDashboardRange(resolvedParams?.range);
  const data = await getDashboardOverview(session, range);

  const canCreateProject = hasAnyAdminPermission(session, ["projects:create"]);
  const canCreateNews = hasAnyAdminPermission(session, ["news:create"]);
  const canManageServices = hasAnyAdminPermission(session, ["services:manage"]);
  const canViewContacts = hasAnyAdminPermission(session, [
    "contacts:read",
    "contacts:manage",
  ]);

  const quickActions = [
    canCreateProject
      ? { label: "Tạo dự án", href: "/admin/projects", icon: Plus }
      : null,
    canCreateNews
      ? { label: "Tạo bài viết", href: "/admin/news", icon: Plus }
      : null,
    canManageServices
      ? { label: "Tạo dịch vụ", href: "/admin/services", icon: Plus }
      : null,
    canViewContacts
      ? { label: "Xem liên hệ mới", href: "/admin/contacts", icon: ArrowRight }
      : null,
  ].filter((a): a is NonNullable<typeof a> => a !== null);

  const kpiCards = [
    data.kpis.totalProjects !== null
      ? {
          label: "Tổng số dự án",
          value: data.kpis.totalProjects,
          href: "/admin/projects",
          icon: Building2,
        }
      : null,
    data.kpis.inProgressProjects !== null
      ? {
          label: "Dự án đang thực hiện",
          value: data.kpis.inProgressProjects,
          href: "/admin/projects",
          icon: Hammer,
        }
      : null,
    data.kpis.completedProjects !== null
      ? {
          label: "Dự án hoàn thành",
          value: data.kpis.completedProjects,
          href: "/admin/projects",
          icon: CheckCircle2,
        }
      : null,
    data.kpis.totalContacts !== null
      ? {
          label: "Tổng khách hàng / liên hệ",
          value: data.kpis.totalContacts,
          href: "/admin/contacts",
          icon: MessageSquare,
        }
      : null,
    data.kpis.publishedPosts !== null
      ? {
          label: "Tin tức đã xuất bản",
          value: data.kpis.publishedPosts,
          href: "/admin/news",
          icon: Newspaper,
        }
      : null,
    data.kpis.openJobs !== null
      ? {
          label: "Tin tuyển dụng đang mở",
          value: data.kpis.openJobs,
          href: "/admin/careers",
          icon: Briefcase,
        }
      : null,
    data.kpis.newApplications !== null
      ? {
          label: "Hồ sơ ứng tuyển mới",
          value: data.kpis.newApplications,
          href: "/admin/careers",
          icon: UserPlus,
        }
      : null,
  ].filter((c): c is NonNullable<typeof c> => c !== null);

  return (
    <div className="space-y-6">
      {/* Header Bar + Time Filter + Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            Xin chào, {session.user.fullName}
          </p>
          <h2 className="mt-1 font-sans text-lg font-semibold text-foreground">
            Tổng quan vận hành Xây Dựng Gia Châu
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Suspense fallback={null}>
            <DashboardRangeFilter currentRange={range} />
          </Suspense>

          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-xs font-medium text-background transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 1. KPI Cards */}
      {kpiCards.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group rounded-md border border-border bg-card p-5 shadow-xs transition-colors hover:border-accent"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">
                    {card.label}
                  </span>
                  <Icon className="h-4 w-4 shrink-0 text-accent" />
                </div>
                <p className="mt-3 font-sans text-3xl font-semibold text-foreground">
                  {card.value}
                </p>
              </Link>
            );
          })}
        </div>
      )}

      {/* 2. Charts */}
      {(data.permissions.projects || data.permissions.contacts) && (
        <div className="grid gap-6 lg:grid-cols-3">
          {data.permissions.projects && (
            <>
              <MonthlyBarChart
                title="Dự án theo thời gian"
                subtitle={`Số dự án tạo mới (${range === "3m" ? "3" : range === "12m" ? "12" : "6"} tháng)`}
                data={data.charts.projectsByMonth}
                emptyMessage="Chưa có dữ liệu dự án theo tháng"
                variant="trend"
              />
              <ProjectStatusDonutChart
                data={data.charts.projectStatusDistribution}
              />
            </>
          )}
          {data.permissions.contacts && (
            <MonthlyBarChart
              title="Liên hệ theo tháng"
              subtitle={`Yêu cầu tư vấn (${range === "3m" ? "3" : range === "12m" ? "12" : "6"} tháng)`}
              data={data.charts.contactsByMonth}
              emptyMessage="Chưa có dữ liệu liên hệ theo tháng"
              variant="bar"
            />
          )}
        </div>
      )}

      {/* 3. Recent Activities */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Projects */}
        {data.permissions.projects && (
          <div className="rounded-md border border-border bg-card p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-sans text-sm font-semibold text-foreground">
                Dự án mới
              </h3>
              <Link
                href="/admin/projects"
                className="text-xs font-medium text-accent hover:underline"
              >
                Xem tất cả
              </Link>
            </div>
            {data.recent.projects.length === 0 ? (
              <p className="rounded-md border border-dashed border-border bg-surface/50 py-8 text-center text-xs text-muted">
                Chưa có dự án nào trong cơ sở dữ liệu.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.recent.projects.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {p.title}
                      </p>
                      <p className="text-[11px] text-muted">{p.projectStatus}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted">
                      {formatShortDate(p.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Recent Contacts */}
        {data.permissions.contacts && (
          <div className="rounded-md border border-border bg-card p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-sans text-sm font-semibold text-foreground">
                Liên hệ mới
              </h3>
              <Link
                href="/admin/contacts"
                className="text-xs font-medium text-accent hover:underline"
              >
                Xem tất cả
              </Link>
            </div>
            {data.recent.contacts.length === 0 ? (
              <p className="rounded-md border border-dashed border-border bg-surface/50 py-8 text-center text-xs text-muted">
                Chưa có yêu cầu liên hệ nào.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.recent.contacts.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {c.fullName}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {c.inquiryType} · {c.statusName}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted">
                      {formatShortDate(c.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Recent Job Applications */}
        {data.permissions.careers && (
          <div className="rounded-md border border-border bg-card p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-sans text-sm font-semibold text-foreground">
                Hồ sơ ứng tuyển mới
              </h3>
              <Link
                href="/admin/careers"
                className="text-xs font-medium text-accent hover:underline"
              >
                Xem tất cả
              </Link>
            </div>
            {data.recent.applications.length === 0 ? (
              <p className="rounded-md border border-dashed border-border bg-surface/50 py-8 text-center text-xs text-muted">
                Chưa có hồ sơ ứng tuyển nào.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.recent.applications.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {a.fullName}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {a.jobTitle} · {a.status}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted">
                      {formatShortDate(a.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Recent Admin Activity Logs */}
        {data.permissions.activity && (
          <div className="rounded-md border border-border bg-card p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-sans text-sm font-semibold text-foreground">
                <History className="h-4 w-4 text-accent" />
                Hoạt động quản trị gần đây
              </h3>
              <Link
                href="/admin/activity-logs"
                className="text-xs font-medium text-accent hover:underline"
              >
                Xem tất cả
              </Link>
            </div>
            {data.recent.activities.length === 0 ? (
              <p className="rounded-md border border-dashed border-border bg-surface/50 py-8 text-center text-xs text-muted">
                Chưa có hoạt động quản trị nào được ghi nhận.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.recent.activities.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {log.action} · {log.module}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {log.actor}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted">
                      {formatShortDate(log.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
