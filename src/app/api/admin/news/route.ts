import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession } from "@/lib/admin-auth";
import { postFormSchema } from "@/modules/news/schema";
import {
  createPost,
  DuplicatePostSlugError,
  listAdminPosts,
} from "@/modules/news/repository";
import { revalidatePublicNews } from "@/modules/news/revalidate";

export async function GET(request: Request) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasPermission(session, "news:read")) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const data = await listAdminPosts({
    page: Number(searchParams.get("page") || 1),
    pageSize: Number(searchParams.get("pageSize") || 10),
    search: searchParams.get("search") || "",
    status: searchParams.get("status") || "",
    categoryId: searchParams.get("categoryId") || "",
    sortBy:
      (searchParams.get("sortBy") as "createdAt" | "updatedAt" | "publishedAt") ||
      "createdAt",
    sortDir: (searchParams.get("sortDir") as "asc" | "desc") || "desc",
  });

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  if (!isCsrfSafe(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  }

  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasPermission(session, "news:create")) {
    return NextResponse.json(
      { error: "Không có quyền tạo bài viết (news:create)." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = postFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Dữ liệu bài viết không hợp lệ.",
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
    const created = await createPost(parsed.data, session.user.id, ip);
    revalidatePublicNews(created.slug);

    return NextResponse.json({ success: true, post: created }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicatePostSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Không thể tạo bài viết." },
      { status: 500 }
    );
  }
}
