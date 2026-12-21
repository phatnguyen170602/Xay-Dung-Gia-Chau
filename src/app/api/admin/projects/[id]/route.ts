import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession } from "@/lib/admin-auth";
import { projectFormSchema } from "@/modules/projects/schema";
import {
  DuplicateSlugError,
  getAdminProjectById,
  NotFoundError,
  softDeleteProject,
  updateProject,
} from "@/modules/projects/repository";
import { revalidatePublicProjects } from "@/modules/projects/revalidate";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasPermission(session, "projects:read")) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { id } = await params;
  const project = await getAdminProjectById(id);
  if (!project) {
    return NextResponse.json({ error: "Không tìm thấy dự án." }, { status: 404 });
  }

  return NextResponse.json({ project });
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
  if (!hasPermission(session, "projects:update")) {
    return NextResponse.json(
      { error: "Không có quyền chỉnh sửa dự án." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = projectFormSchema.safeParse(body);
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
      parsed.data.publishStatus === "PUBLISHED" &&
      !hasPermission(session, "projects:publish")
    ) {
      return NextResponse.json(
        { error: "Bạn không có quyền xuất bản dự án (projects:publish)." },
        { status: 403 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? null;
    const updated = await updateProject(id, parsed.data, session.user.id, ip);
    revalidatePublicProjects(updated.slug);

    return NextResponse.json({ success: true, project: updated });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof DuplicateSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Không thể cập nhật dự án." },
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
  if (!hasPermission(session, "projects:delete")) {
    return NextResponse.json(
      { error: "Không có quyền xóa dự án." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const ip = request.headers.get("x-forwarded-for") ?? null;
    const deleted = await softDeleteProject(id, session.user.id, ip);
    revalidatePublicProjects(deleted.slug);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Không thể xóa dự án." },
      { status: 500 }
    );
  }
}
