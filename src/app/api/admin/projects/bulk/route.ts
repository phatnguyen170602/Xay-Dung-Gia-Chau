import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession } from "@/lib/admin-auth";
import { bulkProjectActionSchema } from "@/modules/projects/schema";
import { bulkUpdateProjects } from "@/modules/projects/repository";
import { revalidatePublicProjects } from "@/modules/projects/revalidate";

export async function POST(request: Request) {
  if (!isCsrfSafe(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  }

  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = bulkProjectActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const { ids, action } = parsed.data;
    const requiredPerm =
      action === "DELETE" ? "projects:delete" : "projects:publish";

    if (!hasPermission(session, requiredPerm)) {
      return NextResponse.json(
        { error: `Thiếu quyền thực hiện (${requiredPerm}).` },
        { status: 403 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? null;
    await bulkUpdateProjects(ids, action, session.user.id, ip);
    revalidatePublicProjects();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Không thể thực hiện thao tác hàng loạt." },
      { status: 500 }
    );
  }
}
