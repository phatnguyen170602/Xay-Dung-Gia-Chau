import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession, hasAnyAdminPermission } from "@/lib/admin-auth";
import { serviceFormSchema } from "@/modules/services/schema";
import {
  DuplicateSlugError,
  DuplicateCodeError,
  getAdminServiceById,
  NotFoundError,
  softDeleteService,
  updateService,
} from "@/modules/services/repository";
import { revalidatePublicServices } from "@/modules/services/revalidate";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasAnyAdminPermission(session, ["services:read", "services:manage"])) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { id } = await params;
  const service = await getAdminServiceById(id);
  if (!service) {
    return NextResponse.json({ error: "Không tìm thấy dịch vụ." }, { status: 404 });
  }

  return NextResponse.json({ service });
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
  if (!hasPermission(session, "services:manage")) {
    return NextResponse.json(
      { error: "Không có quyền chỉnh sửa dịch vụ (services:manage)." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    // Support quick publish/unpublish status toggle
    if (
      body &&
      typeof body === "object" &&
      Object.keys(body).length === 1 &&
      typeof body.publishStatus === "string" &&
      ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(body.publishStatus)
    ) {
      const existing = await getAdminServiceById(id);
      if (!existing) {
        return NextResponse.json({ error: "Không tìm thấy dịch vụ." }, { status: 404 });
      }
      const { prisma } = await import("@/lib/prisma");
      const updated = await prisma.$transaction(async (tx) => {
        const svc = await tx.service.update({
          where: { id },
          data: { publishStatus: body.publishStatus },
          select: { id: true, slug: true, publishStatus: true },
        });
        await tx.activityLog.create({
          data: {
            userId: session.user.id,
            action: body.publishStatus === "PUBLISHED" ? "PUBLISH" : "UNPUBLISH",
            module: "services",
            recordId: id,
            metadata: { slug: svc.slug, publishStatus: svc.publishStatus },
            ipAddress: request.headers.get("x-forwarded-for") ?? null,
          },
        });
        return svc;
      });
      revalidatePublicServices(updated.slug);
      return NextResponse.json({ success: true, service: updated });
    }

    const parsed = serviceFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? null;
    const updated = await updateService(id, parsed.data, session.user.id, ip);
    revalidatePublicServices(updated.slug);

    return NextResponse.json({ success: true, service: updated });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof DuplicateSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof DuplicateCodeError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Không thể cập nhật dịch vụ." },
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
  if (!hasPermission(session, "services:manage")) {
    return NextResponse.json(
      { error: "Không có quyền xóa dịch vụ (services:manage)." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const ip = request.headers.get("x-forwarded-for") ?? null;
    const deleted = await softDeleteService(id, session.user.id, ip);
    revalidatePublicServices(deleted.slug);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Không thể xóa dịch vụ." },
      { status: 500 }
    );
  }
}
