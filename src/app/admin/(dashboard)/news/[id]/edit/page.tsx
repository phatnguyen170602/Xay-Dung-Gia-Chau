import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasPermission } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import {
  getAdminPostById,
  getNewsFormOptions,
} from "@/modules/news/repository";
import { NewsFormClient } from "@/components/admin/news/news-form-client";

export const metadata: Metadata = { title: "Chỉnh sửa bài viết" };

function toDateTimeLocal(d: Date | null): string {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default async function AdminEditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSession();
  if (!hasPermission(session, "news:update")) {
    return (
      <AdminAccessDenied
        moduleName="Chỉnh sửa bài viết"
        requiredPermissions={["news:update"]}
      />
    );
  }

  const { id } = await params;
  const [post, options] = await Promise.all([
    getAdminPostById(id),
    getNewsFormOptions(),
  ]);

  if (!post) notFound();

  const vi = post.translations.find((t) => t.locale === "vi");
  const en = post.translations.find((t) => t.locale === "en");

  return (
    <NewsFormClient
      mode="edit"
      postId={post.id}
      categories={options.categories}
      authors={options.authors}
      canPublish={hasPermission(session, "news:publish")}
      initialValues={{
        slug: post.slug,
        categoryId: post.categoryId,
        authorId: post.authorId ?? "",
        status: post.status,
        scheduledAt: toDateTimeLocal(post.scheduledAt),
        thumbnailUrl: post.thumbnailUrl ?? "",
        readTime: post.readTime,
        tags: post.tags.map((r) => r.tag.nameVi),
        titleVi: vi?.title ?? "",
        excerptVi: vi?.excerpt ?? "",
        contentVi: vi?.content ?? "",
        seoTitleVi: vi?.seoTitle ?? "",
        seoDescriptionVi: vi?.seoDescription ?? "",
        ogImageUrlVi: vi?.ogImageUrl ?? "",
        titleEn: en?.title ?? "",
        excerptEn: en?.excerpt ?? "",
        contentEn: en?.content ?? "",
        seoTitleEn: en?.seoTitle ?? "",
        seoDescriptionEn: en?.seoDescription ?? "",
        ogImageUrlEn: en?.ogImageUrl ?? "",
      }}
    />
  );
}
