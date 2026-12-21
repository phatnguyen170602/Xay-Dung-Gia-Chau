import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession } from "@/lib/admin-auth";
import { deleteMediaFile, MediaInUseError } from "@/modules/media/repository";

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
  if (!hasPermission(session, "media:delete")) {
    return NextResponse.json(
      { error: "Không có quyền xóa media (media:delete)." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const ip = request.headers.get("x-forwarded-for") ?? null;
    await deleteMediaFile(id, session.user.id, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof MediaInUseError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    const message =
      error instanceof Error ? error.message : "Không thể xóa media.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
