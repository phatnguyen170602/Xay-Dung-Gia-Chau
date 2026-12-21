import { NextResponse } from "next/server";
import { hasPermission, isCsrfSafe } from "@/lib/auth";
import { getCurrentAdminSession } from "@/lib/admin-auth";
import {
  MediaValidationError,
  listMediaFiles,
  uploadMediaFile,
} from "@/modules/media/repository";

export async function GET(request: Request) {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
  }
  if (!hasPermission(session, "media:read")) {
    return NextResponse.json(
      { error: "Không có quyền xem thư viện media." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const data = await listMediaFiles({
    page: Number(searchParams.get("page") || 1),
    pageSize: Number(searchParams.get("pageSize") || 24),
    search: searchParams.get("search") || "",
    mimeType: searchParams.get("mimeType") || "",
    folderId: searchParams.get("folderId") || "",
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
  if (!hasPermission(session, "media:upload")) {
    return NextResponse.json(
      { error: "Không có quyền tải lên media (media:upload)." },
      { status: 403 }
    );
  }

  try {
    const formData = await request.formData();
    const rawFiles = formData.getAll("files");
    const singleFile = formData.get("file");
    const files = (
      rawFiles.length > 0 ? rawFiles : singleFile ? [singleFile] : []
    ).filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Vui lòng chọn ít nhất một tệp hình ảnh." },
        { status: 400 }
      );
    }

    const altText = formData.get("altText")?.toString() ?? null;
    const folderId = formData.get("folderId")?.toString() ?? null;
    const ip = request.headers.get("x-forwarded-for") ?? null;

    const uploaded = [];
    for (const file of files) {
      const record = await uploadMediaFile({
        file,
        altText,
        folderId,
        userId: session.user.id,
        ipAddress: ip,
      });
      uploaded.push(record);
    }

    return NextResponse.json(
      { success: true, items: uploaded },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const message =
      error instanceof Error ? error.message : "Upload thất bại.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
