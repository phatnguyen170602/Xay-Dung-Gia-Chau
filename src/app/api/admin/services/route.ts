import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession, hasAnyAdminPermission } from "@/lib/admin-auth";
import { serviceFormSchema } from "@/modules/services/schema";
import {
  createService,
  DuplicateSlugError,
  DuplicateCodeError,
  listAdminServices,
} from "@/modules/services/repository";
import { revalidatePublicServices } from "@/modules/services/revalidate";

export async function GET(request: Request) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasAnyAdminPermission(session, ["services:read", "services:manage"])) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const data = await listAdminServices({
    page: Number(searchParams.get("page") || 1),
    pageSize: Number(searchParams.get("pageSize") || 10),
    search: searchParams.get("search") || "",
    publishStatus: searchParams.get("publishStatus") || "",
    categoryId: searchParams.get("categoryId") || "",
    sortBy: (searchParams.get("sortBy") as "createdAt" | "updatedAt" | "title") || "createdAt",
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
  if (!hasPermission(session, "services:manage")) {
    return NextResponse.json({ error: "Không có quyền tạo dịch vụ (services:manage)." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = serviceFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Dữ liệu dịch vụ không hợp lệ.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? null;
    const created = await createService(parsed.data, session.user.id, ip);
    revalidatePublicServices(created.slug);

    return NextResponse.json({ success: true, service: created }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof DuplicateCodeError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Không thể tạo dịch vụ. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
