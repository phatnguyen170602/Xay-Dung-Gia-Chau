import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession, hasAnyAdminPermission } from "@/lib/admin-auth";
import { projectFormSchema } from "@/modules/projects/schema";
import {
  createProject,
  DuplicateSlugError,
  listAdminProjects,
} from "@/modules/projects/repository";
import { revalidatePublicProjects } from "@/modules/projects/revalidate";

export async function GET(request: Request) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasAnyAdminPermission(session, ["projects:read"])) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const data = await listAdminProjects({
    page: Number(searchParams.get("page") || 1),
    pageSize: Number(searchParams.get("pageSize") || 10),
    search: searchParams.get("search") || "",
    publishStatus: searchParams.get("publishStatus") || "",
    projectStatus: searchParams.get("projectStatus") || "",
    categoryId: searchParams.get("categoryId") || "",
    sortBy: (searchParams.get("sortBy") as "createdAt" | "updatedAt") || "createdAt",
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
  if (!hasPermission(session, "projects:create")) {
    return NextResponse.json({ error: "Không có quyền tạo dự án." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = projectFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Dữ liệu dự án không hợp lệ.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    if (
      parsed.data.publishStatus === "PUBLISHED" &&
      !hasPermission(session, "projects:publish")
    ) {
      return NextResponse.json(
        { error: "Bạn không có quyền xuất bản dự án (projects:publish)." },
        { status: 403 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? null;
    const created = await createProject(parsed.data, session.user.id, ip);
    revalidatePublicProjects(created.slug);

    return NextResponse.json({ success: true, project: created }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Không thể tạo dự án. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
