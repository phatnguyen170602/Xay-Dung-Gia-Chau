import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Pencil, ExternalLink } from "lucide-react";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { getAdminPostById } from "@/modules/news/repository";
import { sanitizeRichHtml } from "@/modules/news/sanitize";

export const metadata: Metadata = { title: "Xem trước bài viết" };

export default async function AdminNewsPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSession();
  if (!hasPermission(session, "news:read")) {
    return (
      <AdminAccessDenied
        moduleName="Xem trước bài viết"
        requiredPermissions={["news:read"]}
      />
    );
  }

  const { id } = await params;
  const post = await getAdminPostById(id);
  if (!post) notFound();

  const vi = post.translations.find((t) => t.locale === "vi");
  const en = post.translations.find((t) => t.locale === "en");
  const canUpdate = hasPermission(session, "news:update");
  const isLive =
    post.status === "PUBLISHED" ||
    (post.status === "SCHEDULED" &&
      post.scheduledAt !== null &&
      post.scheduledAt <= new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/news"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h2 className="font-sans text-lg font-semibold text-foreground">
              Preview: {vi?.title || post.slug}
            </h2>
            <p className="text-xs text-muted">
              /{post.slug} · {post.category.nameVi} · {post.status}
              {post.author ? ` · ${post.author.fullName}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {isLive && (
            <Link
              href={`/news/${post.slug}`}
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
              href={`/admin/news/${post.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-accent hover:text-accent-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
              Chỉnh sửa
            </Link>
          )}
        </div>
      </div>

      <article className="mx-auto max-w-4xl rounded-md border border-border bg-card p-8 shadow-xs space-y-6">
        {post.thumbnailUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.thumbnailUrl}
            alt={vi?.title || post.slug}
            className="max-h-96 w-full rounded object-cover"
          />
        )}

        <header className="border-b border-border pb-6 space-y-2">
          <p className="text-xs uppercase tracking-wider text-accent">
            {post.category.nameVi} · {post.readTime} phút đọc
          </p>
          <h1 className="font-display text-3xl font-medium text-foreground">
            {vi?.title}
          </h1>
          <p className="text-sm text-muted-foreground">{vi?.excerpt}</p>
        </header>

        <div
          className="prose prose-sm dark:prose-invert max-w-none text-foreground [&_h2]:mt-5 [&_h2]:font-serif [&_h2]:text-2xl [&_h3]:mt-4 [&_h3]:font-serif [&_h3]:text-xl [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_img]:my-4 [&_img]:rounded [&_a]:text-accent [&_a]:underline"
          dangerouslySetInnerHTML={{
            __html: sanitizeRichHtml(vi?.content || ""),
          }}
        />

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            {post.tags.map((rel) => (
              <span
                key={rel.tagId}
                className="rounded border border-border bg-surface px-2.5 py-1 text-xs text-muted-foreground"
              >
                #{rel.tag.nameVi}
              </span>
            ))}
          </div>
        )}

        {en && (
          <div className="mt-8 border-t border-border pt-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              English Preview
            </p>
            <h2 className="font-display text-2xl font-medium text-foreground">
              {en.title}
            </h2>
            <p className="text-sm text-muted-foreground">{en.excerpt}</p>
            <div
              className="prose prose-sm dark:prose-invert max-w-none text-foreground"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichHtml(en.content),
              }}
            />
          </div>
        )}
      </article>
    </div>
  );
}
