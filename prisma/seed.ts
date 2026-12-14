import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL must be set to run seed.");
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const PERMISSIONS = [
  // Projects
  { code: "projects:read", module: "projects", action: "read", description: "View projects" },
  { code: "projects:create", module: "projects", action: "create", description: "Create projects" },
  { code: "projects:update", module: "projects", action: "update", description: "Update projects" },
  { code: "projects:delete", module: "projects", action: "delete", description: "Delete projects" },
  { code: "projects:publish", module: "projects", action: "publish", description: "Publish projects" },
  // Services
  { code: "services:read", module: "services", action: "read", description: "View services" },
  { code: "services:manage", module: "services", action: "manage", description: "Manage services" },
  // News
  { code: "news:read", module: "news", action: "read", description: "View news posts" },
  { code: "news:create", module: "news", action: "create", description: "Create news posts" },
  { code: "news:update", module: "news", action: "update", description: "Update news posts" },
  { code: "news:delete", module: "news", action: "delete", description: "Delete news posts" },
  { code: "news:publish", module: "news", action: "publish", description: "Publish news posts" },
  // Careers
  { code: "careers:read", module: "careers", action: "read", description: "View jobs & applications" },
  { code: "careers:manage", module: "careers", action: "manage", description: "Manage jobs & applications" },
  // Contacts
  { code: "contacts:read", module: "contacts", action: "read", description: "View contacts" },
  { code: "contacts:manage", module: "contacts", action: "manage", description: "Manage contacts & CRM notes" },
  // Media
  { code: "media:read", module: "media", action: "read", description: "View media library" },
  { code: "media:upload", module: "media", action: "upload", description: "Upload media files" },
  { code: "media:delete", module: "media", action: "delete", description: "Delete media files" },
  // Users, Roles, SEO, Settings, Activity
  { code: "users:manage", module: "users", action: "manage", description: "Manage users" },
  { code: "roles:manage", module: "roles", action: "manage", description: "Manage roles and permissions" },
  { code: "seo:manage", module: "seo", action: "manage", description: "Manage SEO metadata & redirects" },
  { code: "settings:manage", module: "settings", action: "manage", description: "Manage website settings" },
  { code: "activity:read", module: "activity", action: "read", description: "View activity logs" },
];

const ROLES = [
  {
    slug: "super-admin",
    name: "Super Admin",
    description: "Full system access including users, roles, and permissions",
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    slug: "admin",
    name: "Admin",
    description: "Manage website content, settings, media, and inquiries",
    isSystem: true,
    permissions: PERMISSIONS.filter((p) => p.code !== "roles:manage").map((p) => p.code),
  },
  {
    slug: "editor",
    name: "Editor",
    description: "Manage news, services, and website content",
    isSystem: true,
    permissions: [
      "news:read",
      "news:create",
      "news:update",
      "news:publish",
      "services:read",
      "services:manage",
      "media:read",
      "media:upload",
      "seo:manage",
    ],
  },
  {
    slug: "project-manager",
    name: "Project Manager",
    description: "Manage projects and project images",
    isSystem: true,
    permissions: [
      "projects:read",
      "projects:create",
      "projects:update",
      "projects:publish",
      "media:read",
      "media:upload",
    ],
  },
  {
    slug: "hr-manager",
    name: "HR Manager",
    description: "Manage recruitment and job applications",
    isSystem: true,
    permissions: ["careers:read", "careers:manage", "media:read"],
  },
  {
    slug: "viewer",
    name: "Viewer",
    description: "Read-only access to authorized modules",
    isSystem: true,
    permissions: [
      "projects:read",
      "services:read",
      "news:read",
      "careers:read",
      "contacts:read",
      "media:read",
      "activity:read",
    ],
  },
];

async function main() {
  console.log("Seeding Gia Chau Construction database...");

  // 1. Permissions
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: {
        module: perm.module,
        action: perm.action,
        description: perm.description,
      },
      create: perm,
    });
  }

  const allPerms = await prisma.permission.findMany();
  const permByCode = new Map(allPerms.map((p) => [p.code, p.id]));

  // 2. Roles & RolePermissions
  for (const roleDef of ROLES) {
    const role = await prisma.role.upsert({
      where: { slug: roleDef.slug },
      update: {
        name: roleDef.name,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
      },
      create: {
        slug: roleDef.slug,
        name: roleDef.name,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
      },
    });

    const rolePermRows = roleDef.permissions
      .map((code) => permByCode.get(code))
      .filter((id): id is string => Boolean(id))
      .map((permissionId) => ({ roleId: role.id, permissionId }));

    if (rolePermRows.length > 0) {
      await prisma.rolePermission.createMany({
        data: rolePermRows,
        skipDuplicates: true,
      });
    }
  }

  // 3. Initial Super Admin User (from env vars, idempotent)
  const adminUsername = process.env.SEED_ADMIN_USERNAME?.trim();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim() || null;
  const adminFullName =
    process.env.SEED_ADMIN_FULLNAME?.trim() || "Gia Chau Super Admin";

  if (adminUsername && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const adminUser = await prisma.user.upsert({
      where: { username: adminUsername },
      update: {
        fullName: adminFullName,
        email: adminEmail,
        isActive: true,
      },
      create: {
        username: adminUsername,
        passwordHash,
        fullName: adminFullName,
        email: adminEmail,
        isActive: true,
      },
    });

    const superAdminRole = await prisma.role.findUnique({
      where: { slug: "super-admin" },
    });

    if (superAdminRole) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId: { userId: adminUser.id, roleId: superAdminRole.id },
        },
        update: {},
        create: { userId: adminUser.id, roleId: superAdminRole.id },
      });
    }
    console.log(`Super Admin account ensured for username: ${adminUsername}`);
  } else {
    console.log(
      "Skipping Super Admin creation: set SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD in .env to create the initial admin user."
    );
  }

  // 4. Contact Statuses
  const contactStatuses = [
    { code: "NEW", nameVi: "Mới tiếp nhận", nameEn: "New", color: "#2563eb", sortOrder: 1 },
    { code: "CONTACTED", nameVi: "Đã liên hệ", nameEn: "Contacted", color: "#d97706", sortOrder: 2 },
    { code: "CONSULTING", nameVi: "Đang tư vấn", nameEn: "Consulting", color: "#7c3aed", sortOrder: 3 },
    { code: "QUOTED", nameVi: "Đã báo giá", nameEn: "Quoted", color: "#059669", sortOrder: 4 },
    { code: "CLOSED", nameVi: "Hoàn tất / Lưu trữ", nameEn: "Closed", color: "#64748b", sortOrder: 5 },
  ];
  for (const status of contactStatuses) {
    await prisma.contactStatus.upsert({
      where: { code: status.code },
      update: status,
      create: status,
    });
  }

  // 5. Project Categories
  const projectCategories = [
    { slug: "villa", nameVi: "Biệt thự", nameEn: "Villa", sortOrder: 1 },
    { slug: "townhouse", nameVi: "Nhà phố", nameEn: "Townhouse", sortOrder: 2 },
    { slug: "commercial", nameVi: "Thương mại & Văn phòng", nameEn: "Commercial & Office", sortOrder: 3 },
    { slug: "interior", nameVi: "Nội thất", nameEn: "Interior Fit-Out", sortOrder: 4 },
  ];
  for (const cat of projectCategories) {
    await prisma.projectCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  // 6. Service Categories
  const serviceCategories = [
    { slug: "construction", nameVi: "Thi công xây dựng", nameEn: "Construction", sortOrder: 1 },
    { slug: "design", nameVi: "Thiết kế kiến trúc & nội thất", nameEn: "Design", sortOrder: 2 },
    { slug: "legal", nameVi: "Pháp lý & Xin phép", nameEn: "Legal & Permits", sortOrder: 3 },
  ];
  for (const cat of serviceCategories) {
    await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  // 7. Post Categories
  const postCategories = [
    { slug: "technical-guide", nameVi: "Kỹ thuật thi công", nameEn: "Technical Guide", sortOrder: 1 },
    { slug: "architecture", nameVi: "Kiến trúc", nameEn: "Architecture", sortOrder: 2 },
    { slug: "legal", nameVi: "Pháp lý xây dựng", nameEn: "Legal & Permits", sortOrder: 3 },
  ];
  for (const cat of postCategories) {
    await prisma.postCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  // 8. Default Website Settings
  const settings = [
    { key: "company_name_vi", value: "Xây Dựng Gia Châu", group: "general" },
    { key: "company_name_en", value: "Gia Chau Construction", group: "general" },
    { key: "company_short_name", value: "GIA CHAU", group: "general" },
    { key: "contact_phone", value: "0900 000 000", group: "contact" },
    { key: "contact_email", value: "contact@giachauconstruction.vn", group: "contact" },
    { key: "company_address", value: "TP. Hồ Chí Minh, Việt Nam", group: "contact" },
    { key: "business_hours", value: "Thứ 2 – Thứ 7: 08:00 – 17:30", group: "contact" },
    { key: "social_zalo", value: "", group: "social" },
    { key: "social_messenger", value: "", group: "social" },
    { key: "social_facebook", value: "", group: "social" },
  ];
  for (const setting of settings) {
    await prisma.websiteSetting.upsert({
      where: { key: setting.key },
      update: { group: setting.group },
      create: setting,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
