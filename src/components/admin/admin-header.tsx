"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/shared/theme-provider";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronRight,
  ChevronDown,
  LogOut,
  ExternalLink,
  User as UserIcon,
} from "lucide-react";
import type { AdminNavItem } from "@/config/admin-nav";
import type {
  AdminNotificationItem,
  AdminUserProfile,
} from "@/lib/admin-auth";

interface AdminHeaderProps {
  user: AdminUserProfile;
  navItems: AdminNavItem[];
  notifications: AdminNotificationItem[];
  onOpenMobileMenu: () => void;
}

function getInitials(fullName: string, username: string): string {
  const source = (fullName || username || "A").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminHeader({
  user,
  navItems,
  notifications,
  onOpenMobileMenu,
}: AdminHeaderProps) {
  const pathname = usePathname() || "/admin/dashboard";
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentNav = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  const pageTitle = currentNav?.label ?? "Admin";

  const filteredNav = searchQuery.trim()
    ? navItems.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : [];

  const totalNotifCount = notifications.reduce((acc, n) => acc + n.count, 0);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
      {/* Left: Mobile trigger + Breadcrumb & Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu điều hướng"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 text-[11px] text-muted"
          >
            <Link href="/admin/dashboard" className="hover:text-foreground">
              Admin
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <span className="truncate font-medium text-foreground">
              {pageTitle}
            </span>
          </nav>
          <h1 className="truncate font-sans text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: Search, Notifications, Theme Toggle, User Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Module Search */}
        <div ref={searchRef} className="relative hidden md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Tìm module quản trị..."
              aria-label="Tìm module quản trị"
              className="h-9 w-52 rounded-md border border-border bg-surface pl-8 pr-3 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none lg:w-64"
            />
          </div>

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 mt-1.5 w-64 rounded-md border border-border bg-card p-1.5 shadow-lg">
              {filteredNav.length === 0 ? (
                <p className="px-3 py-2 text-xs text-muted">
                  Không tìm thấy module phù hợp.
                </p>
              ) : (
                filteredNav.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center justify-between rounded-sm px-3 py-2 text-xs font-medium text-foreground hover:bg-surface"
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] uppercase text-muted">
                      {item.group}
                    </span>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Thông báo"
            aria-expanded={notifOpen}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-surface"
          >
            <Bell className="h-4 w-4" />
            {totalNotifCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-foreground">
                {totalNotifCount > 99 ? "99+" : totalNotifCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-md border border-border bg-card p-2 shadow-lg">
              <div className="border-b border-border px-2.5 py-2">
                <p className="text-xs font-semibold text-foreground">
                  Thông báo hệ thống
                </p>
              </div>
              {notifications.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-muted">
                  Không có thông báo mới.
                </p>
              ) : (
                <div className="mt-1 space-y-1">
                  {notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-sm px-2.5 py-2 transition-colors hover:bg-surface"
                    >
                      <p className="text-xs font-medium text-foreground">
                        {n.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {n.description}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="Chuyển giao diện sáng / tối"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-surface"
        >
          <Sun className="hidden h-4 w-4 dark:block" />
          <Moon className="block h-4 w-4 dark:hidden" />
        </button>

        {/* User Avatar & Dropdown */}
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setUserMenuOpen((prev) => !prev)}
            aria-expanded={userMenuOpen}
            className="flex items-center gap-2 rounded-md border border-border bg-card py-1 pl-1.5 pr-2.5 text-left transition-colors hover:bg-surface"
          >
            {user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatar}
                alt={user.fullName}
                className="h-7 w-7 rounded-sm object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-sm bg-foreground text-[11px] font-semibold text-background">
                {getInitials(user.fullName, user.username)}
              </div>
            )}
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-28 truncate text-xs font-medium text-foreground">
                {user.fullName}
              </p>
              <p className="max-w-28 truncate text-[10px] text-muted">
                {user.role || "Staff"}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-md border border-border bg-card p-1.5 shadow-lg">
              <div className="border-b border-border px-3 py-2.5">
                <p className="truncate text-xs font-semibold text-foreground">
                  {user.fullName}
                </p>
                <p className="truncate text-[11px] text-muted">
                  @{user.username}
                  {user.email ? ` · ${user.email}` : ""}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {user.roles.map((r) => (
                    <span
                      key={r.slug}
                      className="rounded-sm bg-surface px-1.5 py-0.5 text-[10px] font-medium text-foreground"
                    >
                      {r.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-1 space-y-0.5">
                <Link
                  href="/admin/dashboard"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 rounded-sm px-3 py-2 text-xs text-foreground hover:bg-surface"
                >
                  <UserIcon className="h-3.5 w-3.5 text-muted" />
                  <span>Tổng quan tài khoản</span>
                </Link>
                <Link
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 rounded-sm px-3 py-2 text-xs text-foreground hover:bg-surface"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-muted" />
                  <span>Xem Public Website</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{loggingOut ? "Đang đăng xuất..." : "Đăng xuất"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
