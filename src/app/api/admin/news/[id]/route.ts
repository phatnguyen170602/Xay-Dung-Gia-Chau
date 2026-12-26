import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { postFormSchema } from "@/modules/news/schema";
import {
  DuplicatePostSlugError,
  getAdminPostById,
  PostNotFoundError,
  softDeletePost,
  updatePost,
} from "@/modules/news/repository";
import { revalidatePublicNews } from "@/modules/news/revalidate";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasPermission(session, "news:read")) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { id } = await params;
  const post = await getAdminPostById(id);
  if (!post) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  return NextResponse.json({ post });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isCsrfSafe(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  }

  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    // Quick publish/unpublish status toggle
    if (
      body &&
      typeof body === "object" &&
      Object.keys(body).length === 1 &&
      typeof body.status === "string" &&
      ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(body.status)
    ) {
      if (!hasPermission(session, "news:publish")) {
        return NextResponse.json(
          { error: "Thiếu quyền xuất bản (news:publish)." },
          { status: 403 }
        );
      }
      const existing = await getAdminPostById(id);
      if (!existing) {
        return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
      }
      const updated = await prisma.$transaction(async (tx) => {
        const p = await tx.post.update({
          where: { id },
          data: {
            status: body.status,
            ...(body.status === "PUBLISHED" && !existing.publishedAt
              ? { publishedAt: new Date() }
              : {}),
          },
          select: { id: true, slug: true, status: true },
        });
        await tx.activityLog.create({
          data: {
            userId: session.user.id,
            action: body.status === "PUBLISHED" ? "PUBLISH" : "UNPUBLISH",
            module: "news",
            recordId: id,
            metadata: { slug: p.slug, status: p.status },
            ipAddress: request.headers.get("x-forwarded-for") ?? null,
          },
        });
        return p;
      });
      revalidatePublicNews(updated.slug);
      return NextResponse.json({ success: true, post: updated });
    }

    if (!hasPermission(session, "news:update")) {
      return NextResponse.json(
        { error: "Không có quyền chỉnh sửa bài viết (news:update)." },
        { status: 403 }
      );
    }

    const parsed = postFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    if (
      (parsed.data.status === "PUBLISHED" || parsed.data.status === "SCHEDULED") &&
      !hasPermission(session, "news:publish")
    ) {
      return NextResponse.json(
        { error: "Bạn không có quyền xuất bản bài viết (news:publish)." },
        { status: 403 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? null;
    const updated = await updatePost(id, parsed.data, session.user.id, ip);
    revalidatePublicNews(updated.slug);

    return NextResponse.json({ success: true, post: updated });
  } catch (error) {
    if (error instanceof PostNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof DuplicatePostSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Không thể cập nhật bài viết." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isCsrfSafe(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  }

  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasPermission(session, "news:delete")) {
    return NextResponse.json(
      { error: "Không có quyền xóa bài viết (news:delete)." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const ip = request.headers.get("x-forwarded-for") ?? null;
    const deleted = await softDeletePost(id, session.user.id, ip);
    revalidatePublicNews(deleted.slug);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof PostNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Không thể xóa bài viết." },
      { status: 500 }
    );
  }
}
