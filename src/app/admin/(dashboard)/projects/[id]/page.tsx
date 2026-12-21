import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Pencil, ExternalLink, Star } from "lucide-react";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { getAdminProjectById } from "@/modules/projects/repository";

export const metadata: Metadata = { title: "Chi tiết dự án" };

export default async function AdminProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSession();
  if (!hasPermission(session, "projects:read")) {
    return (
      <AdminAccessDenied
        moduleName="Chi tiết dự án"
        requiredPermissions={["projects:read"]}
      />
    );
  }

  const { id } = await params;
  const project = await getAdminProjectById(id);
  if (!project) {
    notFound();
  }

  const vi = project.translations.find((t) => t.locale === "vi");
  const en = project.translations.find((t) => t.locale === "en");
  const canUpdate = hasPermission(session, "projects:update");

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-sans text-lg font-semibold text-foreground">
                {vi?.title || project.slug}
              </h2>
              {project.featured && (
                <Star className="h-4 w-4 fill-accent text-accent" />
              )}
            </div>
            <p className="text-xs text-muted">
              /{project.slug} · {project.category.nameVi} · {project.publishStatus}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {project.publishStatus === "PUBLISHED" && (
            <Link
              href={`/projects/${project.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-accent"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Xem trên Public
            </Link>
          )}
          {canUpdate && (
            <Link
              href={`/admin/projects/${project.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-accent hover:text-accent-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
              Chỉnh sửa
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-md border border-border bg-card p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Nội dung Tiếng Việt
            </h3>
            {vi?.summary && (
              <p className="text-sm font-medium text-foreground">{vi.summary}</p>
            )}
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {vi?.description}
            </p>
          </div>

          {en && (
            <div className="rounded-md border border-border bg-card p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                English Content ({en.title})
              </h3>
              {en.summary && (
                <p className="text-sm font-medium text-foreground">
                  {en.summary}
                </p>
              )}
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {en.description}
              </p>
            </div>
          )}

          <div className="rounded-md border border-border bg-card p-6 shadow-xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Gallery ({project.images.length} ảnh)
            </h3>
            {project.images.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Chưa có ảnh gallery.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.images.map((img) => (
                  <div
                    key={img.id}
                    className="overflow-hidden rounded border border-border bg-surface"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.altText || vi?.title || project.slug}
                      className="h-40 w-full object-cover"
                    />
                    {img.captionVi && (
                      <p className="p-2.5 text-xs text-muted-foreground">
                        {img.captionVi}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-md border border-border bg-card p-5 shadow-xs space-y-3 text-xs">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Thông số dự án
            </h3>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted">Địa điểm</span>
              <span className="font-medium text-foreground">{project.location}</span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted">Chủ đầu tư</span>
              <span className="font-medium text-foreground">
                {project.investor || "—"}
              </span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted">Quy mô</span>
              <span className="font-medium text-foreground">
                {project.constructionScale || "—"}
              </span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted">Tiến độ</span>
              <span className="font-medium text-foreground">
                {project.projectStatus}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted">Xuất bản</span>
              <span className="font-medium text-foreground">
                {project.publishStatus}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
