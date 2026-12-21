"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Wrench,
  Newspaper,
  Briefcase,
  MessageSquare,
  Image as ImageIcon,
  Users,
  Shield,
  SearchCheck,
  Settings,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminIconName, AdminNavItem } from "@/config/admin-nav";

const ICON_MAP: Record<AdminIconName, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Building2,
  Wrench,
  Newspaper,
  Briefcase,
  MessageSquare,
  Image: ImageIcon,
  Users,
  Shield,
  SearchCheck,
  Settings,
  History,
};

const GROUP_LABELS: Record<AdminNavItem["group"], string> = {
  overview: "Tổng quan",
  content: "Nội dung",
  operations: "Vận hành",
  system: "Hệ thống",
};

interface AdminSidebarProps {
  navItems: AdminNavItem[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  navItems,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname() || "/admin/dashboard";

  const groups: AdminNavItem["group"][] = [
    "overview",
    "content",
    "operations",
    "system",
  ];

  const renderNavContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-card text-card-foreground">
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-border px-4",
            isCollapsed ? "justify-center" : "justify-between"
          )}
        >
          <Link
            href="/admin/dashboard"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-foreground text-background">
              <span className="font-serif text-xs font-bold tracking-wider">
                GC
              </span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-semibold tracking-wide text-foreground">
                  GIA CHAU
                </p>
                <p className="truncate text-[10px] uppercase tracking-[0.18em] text-muted">
                  Enterprise Admin
                </p>
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Đóng menu"
              className="rounded-md p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Thu gọn sidebar"
                title="Thu gọn sidebar"
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCollapsed && (
          <div className="flex justify-center border-b border-border py-2.5">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Mở rộng sidebar"
              title="Mở rộng sidebar"
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav
          aria-label="Admin navigation"
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        >
          {groups.map((group) => {
            const items = navItems.filter((item) => item.group === group);
            if (items.length === 0) return null;

            return (
              <div key={group} className="space-y-1">
                {!isCollapsed ? (
                  <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                    {GROUP_LABELS[group]}
                  </p>
                ) : (
                  <div className="mx-2 my-2 border-t border-border first:hidden" />
                )}

                {items.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      onClick={isMobile ? onCloseMobile : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                        isCollapsed && "justify-center px-2",
                        active
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:bg-surface hover:text-foreground"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active
                            ? "text-background"
                            : "text-muted group-hover:text-foreground"
                        )}
                      />

                      {!isCollapsed && (
                        <span className="truncate">{item.label}</span>
                      )}

                      {/* Tooltip when collapsed */}
                      {isCollapsed && (
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground shadow-md group-hover:block"
                        >
                          {item.label}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "flex items-center justify-center rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent",
              isCollapsed && "px-2 text-[10px]"
            )}
            title="Xem Public Website"
          >
            {isCollapsed ? "Web" : "Xem Public Website ↗"}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-card transition-[width] duration-200 lg:block",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border bg-card shadow-xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
