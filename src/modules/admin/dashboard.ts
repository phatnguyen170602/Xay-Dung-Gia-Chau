import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { AuthSession } from "@/lib/auth";
import { hasAnyAdminPermission } from "@/lib/admin-auth";

export type DashboardRange = "3m" | "6m" | "12m";

export function parseDashboardRange(raw?: string): DashboardRange {
  if (raw === "3m" || raw === "6m" || raw === "12m") return raw;
  return "6m";
}

function getMonthBuckets(months: number): Array<{ key: string; label: string }> {
  const now = new Date();
  const buckets: Array<{ key: string; label: string }> = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, "0");
    buckets.push({
      key: `${year}-${month}`,
      label: `T${d.getUTCMonth() + 1}/${String(year).slice(-2)}`,
    });
  }
  return buckets;
}

export interface MonthlyCountPoint {
  key: string;
  label: string;
  count: number;
}

export interface ProjectStatusSlice {
  status: "CONCEPT" | "IN_PROGRESS" | "COMPLETED";
  label: string;
  count: number;
}

export interface DashboardOverviewData {
  range: DashboardRange;
  permissions: {
    projects: boolean;
    contacts: boolean;
    news: boolean;
    careers: boolean;
    activity: boolean;
  };
  kpis: {
    totalProjects: number | null;
    inProgressProjects: number | null;
    completedProjects: number | null;
    totalContacts: number | null;
    publishedPosts: number | null;
    openJobs: number | null;
    newApplications: number | null;
  };
  charts: {
    projectsByMonth: MonthlyCountPoint[];
    projectStatusDistribution: ProjectStatusSlice[];
    contactsByMonth: MonthlyCountPoint[];
  };
  recent: {
    projects: Array<{
      id: string;
      slug: string;
      title: string;
      projectStatus: string;
      createdAt: string;
    }>;
    contacts: Array<{
      id: string;
      fullName: string;
      inquiryType: string;
      statusName: string;
      statusCode: string;
      createdAt: string;
    }>;
    applications: Array<{
      id: string;
      fullName: string;
      jobTitle: string;
      status: string;
      createdAt: string;
    }>;
    activities: Array<{
      id: string;
      action: string;
      module: string;
      actor: string;
      createdAt: string;
    }>;
  };
}

export async function getDashboardOverview(
  session: AuthSession,
  range: DashboardRange
): Promise<DashboardOverviewData> {
  const months = range === "3m" ? 3 : range === "12m" ? 12 : 6;
  const buckets = getMonthBuckets(months);
  const now = new Date();
  const startDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (months - 1), 1)
  );

  const canProjects = hasAnyAdminPermission(session, ["projects:read"]);
  const canContacts = hasAnyAdminPermission(session, ["contacts:read"]);
  const canNews = hasAnyAdminPermission(session, ["news:read"]);
  const canCareers = hasAnyAdminPermission(session, ["careers:read"]);
  const canActivity = hasAnyAdminPermission(session, ["activity:read"]);

  const [
    projectStatusGroups,
    totalContacts,
    publishedPosts,
    openJobs,
    newApplications,
    projectsMonthlyRaw,
    contactsMonthlyRaw,
    recentProjectsRaw,
    recentContactsRaw,
    recentAppsRaw,
    recentLogsRaw,
  ] = await Promise.all([
    canProjects
      ? prisma.project.groupBy({
          by: ["projectStatus"],
          where: { deletedAt: null },
          _count: { _all: true },
        })
      : Promise.resolve(null),
    canContacts ? prisma.contact.count() : Promise.resolve(null),
    canNews
      ? prisma.post.count({ where: { deletedAt: null, status: "PUBLISHED" } })
      : Promise.resolve(null),
    canCareers
      ? prisma.jobPosition.count({
          where: {
            deletedAt: null,
            status: "PUBLISHED",
            OR: [{ deadline: null }, { deadline: { gte: now } }],
          },
        })
      : Promise.resolve(null),
    canCareers
      ? prisma.jobApplication.count({ where: { status: "NEW" } })
      : Promise.resolve(null),
    canProjects
      ? prisma.$queryRaw<Array<{ month: string; count: number }>>(Prisma.sql`
          SELECT to_char(date_trunc('month', created_at AT TIME ZONE 'UTC'), 'YYYY-MM') AS month,
                 COUNT(*)::int AS count
          FROM projects
          WHERE deleted_at IS NULL AND created_at >= ${startDate}
          GROUP BY 1
          ORDER BY 1 ASC
        `)
      : Promise.resolve([]),
    canContacts
      ? prisma.$queryRaw<Array<{ month: string; count: number }>>(Prisma.sql`
          SELECT to_char(date_trunc('month', created_at AT TIME ZONE 'UTC'), 'YYYY-MM') AS month,
                 COUNT(*)::int AS count
          FROM contacts
          WHERE created_at >= ${startDate}
          GROUP BY 1
          ORDER BY 1 ASC
        `)
      : Promise.resolve([]),
    canProjects
      ? prisma.project.findMany({
          take: 5,
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            slug: true,
            projectStatus: true,
            createdAt: true,
            translations: {
              where: { locale: "vi" },
              select: { title: true },
              take: 1,
            },
          },
        })
      : Promise.resolve([]),
    canContacts
      ? prisma.contact.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            fullName: true,
            inquiryType: true,
            createdAt: true,
            status: { select: { nameVi: true, code: true } },
          },
        })
      : Promise.resolve([]),
    canCareers
      ? prisma.jobApplication.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            fullName: true,
            status: true,
            createdAt: true,
            jobPosition: { select: { titleVi: true } },
          },
        })
      : Promise.resolve([]),
    canActivity
      ? prisma.activityLog.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            action: true,
            module: true,
            createdAt: true,
            user: { select: { fullName: true, username: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  // Compute project status counts from groupBy (1 query instead of 3 count queries)
  let totalProjects: number | null = null;
  let inProgressProjects: number | null = null;
  let completedProjects: number | null = null;
  let conceptProjects = 0;

  if (projectStatusGroups) {
    const map = new Map(
      projectStatusGroups.map((g) => [g.projectStatus, g._count._all])
    );
    conceptProjects = map.get("CONCEPT") ?? 0;
    inProgressProjects = map.get("IN_PROGRESS") ?? 0;
    completedProjects = map.get("COMPLETED") ?? 0;
    totalProjects = conceptProjects + inProgressProjects + completedProjects;
  }

  const projectMonthMap = new Map(
    projectsMonthlyRaw.map((r) => [r.month, Number(r.count)])
  );
  const contactMonthMap = new Map(
    contactsMonthlyRaw.map((r) => [r.month, Number(r.count)])
  );

  return {
    range,
    permissions: {
      projects: canProjects,
      contacts: canContacts,
      news: canNews,
      careers: canCareers,
      activity: canActivity,
    },
    kpis: {
      totalProjects,
      inProgressProjects,
      completedProjects,
      totalContacts,
      publishedPosts,
      openJobs,
      newApplications,
    },
    charts: {
      projectsByMonth: buckets.map((b) => ({
        key: b.key,
        label: b.label,
        count: projectMonthMap.get(b.key) ?? 0,
      })),
      projectStatusDistribution: canProjects
        ? [
            { status: "CONCEPT", label: "Ý tưởng / Chuẩn bị", count: conceptProjects },
            {
              status: "IN_PROGRESS",
              label: "Đang thực hiện",
              count: inProgressProjects ?? 0,
            },
            {
              status: "COMPLETED",
              label: "Hoàn thành",
              count: completedProjects ?? 0,
            },
          ]
        : [],
      contactsByMonth: buckets.map((b) => ({
        key: b.key,
        label: b.label,
        count: contactMonthMap.get(b.key) ?? 0,
      })),
    },
    recent: {
      projects: recentProjectsRaw.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.translations[0]?.title || p.slug,
        projectStatus: p.projectStatus,
        createdAt: p.createdAt.toISOString(),
      })),
      contacts: recentContactsRaw.map((c) => ({
        id: c.id,
        fullName: c.fullName,
        inquiryType: c.inquiryType,
        statusName: c.status.nameVi,
        statusCode: c.status.code,
        createdAt: c.createdAt.toISOString(),
      })),
      applications: recentAppsRaw.map((a) => ({
        id: a.id,
        fullName: a.fullName,
        jobTitle: a.jobPosition.titleVi,
        status: a.status,
        createdAt: a.createdAt.toISOString(),
      })),
      activities: recentLogsRaw.map((l) => ({
        id: l.id,
        action: l.action,
        module: l.module,
        actor: l.user?.fullName || l.user?.username || "System",
        createdAt: l.createdAt.toISOString(),
      })),
    },
  };
}
