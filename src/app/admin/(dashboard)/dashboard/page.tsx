import Link from "next/link";
import type { Metadata } from "next";
import {
  Building2,
  Newspaper,
  MessageSquare,
  Briefcase,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getAuthorizedAdminNav,
  hasAnyAdminPermission,
  requireAdminSession,
} from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function AdminDashboardPage() {
  const session = await requireAdminSession();
  const navItems = getAuthorizedAdminNav(session);

  const canProjects = hasAnyAdminPermission(session, ["projects:read"]);
  const canNews = hasAnyAdminPermission(session, ["news:read"]);
  const canContacts = hasAnyAdminPermission(session, ["contacts:read"]);
  const canCareers = hasAnyAdminPermission(session, ["careers:read"]);
  const canActivity = hasAnyAdminPermission(session, ["activity:read"]);

  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    totalPosts,
    newContacts,
    pendingApplications,
    recentLogs,
  ] = await Promise.all([
    canProjects
      ? prisma.project.count({ where: { deletedAt: null } })
      : Promise.resolve(null),
    canProjects
      ? prisma.project.count({
          where: { deletedAt: null, publishStatus: "PUBLISHED" },
        })
      : Promise.resolve(null),
    canProjects
      ? prisma.project.count({
          where: { deletedAt: null, publishStatus: "DRAFT" },
        })
      : Promise.resolve(null),
    canNews
      ? prisma.post.count({ where: { deletedAt: null } })
      : Promise.resolve(null),
    canContacts
      ? prisma.contact.count({ where: { status: { code: "NEW" } } })
      : Promise.resolve(null),
    canCareers
      ? prisma.jobApplication.count({ where: { status: "NEW" } })
      : Promise.resolve(null),
    canActivity
      ? prisma.activityLog.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            action: true,
            module: true,
            createdAt: true,
            user: { select: { username: true, fullName: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const statCards = [
    canProjects
      ? {
          label: "Tổng dự án",
          value: totalProjects ?? 0,
          sub: `${publishedProjects ?? 0} đã xuất bản · ${draftProjects ?? 0} nháp`,
          href: "/admin/projects",
          icon: Building2,
        }
      : null,
    canNews
      ? {
          label: "Bài viết tin tức",
          value: totalPosts ?? 0,
          sub: "Quản lý bài viết & SEO",
          href: "/admin/news",
          icon: Newspaper,
        }
      : null,
    canContacts
      ? {
          label: "Liên hệ mới",
          value: newContacts ?? 0,
          sub: "Yêu cầu tư vấn chờ xử lý",
          href: "/admin/contacts",
          icon: MessageSquare,
        }
      : null,
    canCareers
      ? {
          label: "Hồ sơ ứng tuyển mới",
          value: pendingApplications ?? 0,
          sub: "Ứng viên chờ duyệt",
          href: "/admin/careers",
          icon: Briefcase,
        }
      : null,
  ].filter((c): c is NonNullable<typeof c> => c !== null);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-md border border-border bg-card p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
              Xin chào, {session.user.fullName}
            </p>
            <h2 className="mt-1 font-sans text-xl font-semibold text-foreground">
              Không gian quản trị Xây Dựng Gia Châu
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Vai trò:{" "}
              <span className="font-medium text-foreground">
                {session.user.roles.map((r) => r.name).join(", ") || "Staff"}
              </span>{" "}
              · Quyền truy cập được xác thực từ PostgreSQL.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span>
              {session.user.isSuperAdmin
                ? "Toàn quyền hệ thống"
                : `${session.user.permissions.length} quyền được cấp`}
            </span>
          </div>
        </div>
      </div>

      {/* Real Database Statistics */}
      {statCards.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group rounded-md border border-border bg-card p-5 shadow-xs transition-colors hover:border-accent"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">
                    {card.label}
                  </span>
                  <Icon className="h-4 w-4 text-accent" />
                </div>
                <p className="mt-3 font-sans text-3xl font-semibold text-foreground">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{card.sub}</p>
              </Link>
            );
          })}
        </div>
      )}

      {/* Accessible Modules & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-md border border-border bg-card p-6 shadow-xs lg:col-span-7">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-foreground">
            Phân hệ được cấp quyền ({navItems.length})
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {navItems
              .filter((item) => item.key !== "dashboard")
              .map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="flex items-center justify-between rounded-md border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-accent"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted" />
                </Link>
              ))}
          </div>
        </div>

        <div className="rounded-md border border-border bg-card p-6 shadow-xs lg:col-span-5">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-foreground">
            Hoạt động quản trị gần đây
          </h3>
          {!canActivity ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Bạn không có quyền xem nhật ký hoạt động (`activity:read`).
            </p>
          ) : recentLogs.length === 0 ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Chưa có hoạt động nào được ghi nhận trong cơ sở dữ liệu.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      {log.action} · {log.module}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {log.user?.fullName || log.user?.username || "System"}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted">
                    {log.createdAt.toLocaleDateString("vi-VN")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
