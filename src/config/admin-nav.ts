export type AdminIconName =
  | "LayoutDashboard"
  | "Building2"
  | "Wrench"
  | "Newspaper"
  | "Briefcase"
  | "MessageSquare"
  | "Image"
  | "Users"
  | "Shield"
  | "SearchCheck"
  | "Settings"
  | "History";

export interface AdminNavItem {
  key: string;
  label: string;
  href: string;
  icon: AdminIconName;
  group: "overview" | "content" | "operations" | "system";
  /** Empty array means any authenticated active admin user can access. */
  requiredPermissions: string[];
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: "LayoutDashboard",
    group: "overview",
    requiredPermissions: [],
  },
  {
    key: "projects",
    label: "Projects",
    href: "/admin/projects",
    icon: "Building2",
    group: "content",
    requiredPermissions: [
      "projects:read",
      "projects:create",
      "projects:update",
      "projects:delete",
      "projects:publish",
    ],
  },
  {
    key: "services",
    label: "Services",
    href: "/admin/services",
    icon: "Wrench",
    group: "content",
    requiredPermissions: ["services:read", "services:manage"],
  },
  {
    key: "news",
    label: "News",
    href: "/admin/news",
    icon: "Newspaper",
    group: "content",
    requiredPermissions: [
      "news:read",
      "news:create",
      "news:update",
      "news:delete",
      "news:publish",
    ],
  },
  {
    key: "careers",
    label: "Careers",
    href: "/admin/careers",
    icon: "Briefcase",
    group: "operations",
    requiredPermissions: ["careers:read", "careers:manage"],
  },
  {
    key: "contacts",
    label: "Contacts",
    href: "/admin/contacts",
    icon: "MessageSquare",
    group: "operations",
    requiredPermissions: ["contacts:read", "contacts:manage"],
  },
  {
    key: "media",
    label: "Media Library",
    href: "/admin/media",
    icon: "Image",
    group: "content",
    requiredPermissions: ["media:read", "media:upload", "media:delete"],
  },
  {
    key: "users",
    label: "Users",
    href: "/admin/users",
    icon: "Users",
    group: "system",
    requiredPermissions: ["users:manage"],
  },
  {
    key: "roles",
    label: "Roles & Permissions",
    href: "/admin/roles",
    icon: "Shield",
    group: "system",
    requiredPermissions: ["roles:manage"],
  },
  {
    key: "seo",
    label: "SEO Management",
    href: "/admin/seo",
    icon: "SearchCheck",
    group: "system",
    requiredPermissions: ["seo:manage"],
  },
  {
    key: "settings",
    label: "Website Settings",
    href: "/admin/settings",
    icon: "Settings",
    group: "system",
    requiredPermissions: ["settings:manage"],
  },
  {
    key: "activity-logs",
    label: "Activity Logs",
    href: "/admin/activity-logs",
    icon: "History",
    group: "system",
    requiredPermissions: ["activity:read"],
  },
];
