import { NextResponse } from "next/server";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const jobSlug = String(formData.get("jobSlug") || "").trim();
    const cv = formData.get("cv");

    if (fullName.length < 2 || phone.length < 8 || !email.includes("@") || !jobSlug) {
      return NextResponse.json(
        { error: "Thông tin ứng viên không hợp lệ / Invalid applicant details." },
        { status: 400 }
      );
    }

    if (!(cv instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng đính kèm tệp CV / CV file is required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(cv.type)) {
      return NextResponse.json(
        { error: "Chỉ chấp nhận định dạng PDF, DOC hoặc DOCX." },
        { status: 400 }
      );
    }

    if (cv.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Dung lượng tệp CV tối đa 5MB." },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          error:
            "Hệ thống cơ sở dữ liệu và Supabase Storage chưa được cấu hình. Vui lòng hoàn tất kết nối ở Giai đoạn 2.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Database schema migration has not been executed yet. Please run Prisma migrations first.",
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form submission." },
      { status: 400 }
    );
  }
}
