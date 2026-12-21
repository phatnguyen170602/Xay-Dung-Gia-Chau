"use client";

import { useState } from "react";
import type { AdminNavItem } from "@/config/admin-nav";
import type {
  AdminNotificationItem,
  AdminUserProfile,
} from "@/lib/admin-auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";

interface AdminShellProps {
  user: AdminUserProfile;
  navItems: AdminNavItem[];
  notifications: AdminNotificationItem[];
  children: React.ReactNode;
}

export function AdminShell({
  user,
  navItems,
  notifications,
  children,
}: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-surface text-foreground">
      <AdminSidebar
        navItems={navItems}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          user={user}
          navItems={navItems}
          notifications={notifications}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
